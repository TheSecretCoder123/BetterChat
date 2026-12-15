/**
 * Whisper panel ("dock"): whispers leave the room chat and go into a panel under it, with one tab per person
 * and a typing box of its own. The room chat's typing box is then always public.
 *
 * Everything is sent through the game's own functions (ChatRoomSendChat / ChatRoomSendWhisper), so gags,
 * owner rules and other mods' hooks apply exactly as they do to ordinary whispers.
 */
import { settings, saveSettings, DEFAULT_DOCK_PERCENT, MIN_DOCK_PERCENT, MAX_DOCK_PERCENT } from "../settings";
import { hook, HookPriority, MOD_FULL_NAME } from "../sdk";

const DOCK_ID = "bcc-whisper-dock";
const LOG_ID = "bcc-whisper-log";
const INPUT_ID = "bcc-whisper-input";
const BOT_ID = "bcc-whisper-bot";
const SEND_ID = "bcc-whisper-send";
const MAX_MESSAGES_PER_TAB = 400;
const MAX_INPUT_LINES = 5;
/** Tab names, relative to the chat text */
const TAB_TEXT_SCALE = 0.85;

interface WhisperTab {
    member: number;
    name: string;
    /** This person's messages; only the active tab's container is shown */
    log: HTMLDivElement;
    unread: number;
    draft: string;
    replyId: string | null;
    present: boolean;
}

const tabs = new Map<number, WhisperTab>();
let activeMember: number | null = null;

let dock: HTMLDivElement | null = null;
let tabBar: HTMLDivElement | null = null;
let logEl: HTMLDivElement | null = null;
let replyBar: HTMLDivElement | null = null;
let replyText: HTMLSpanElement | null = null;
let inputEl: HTMLTextAreaElement | null = null;
let pickerEl: HTMLDivElement | null = null;

/** The person whose tab is sending, while a whisper from the panel is going through the game */
let sendingFor: number | null = null;

/** Messages typed in the panel, for Up/Down recall; kept apart from the room box so a whisper can't be resent publicly */
const history: string[] = [];
let historyIndex = 0;

export function whispersEnabled(): boolean {
    return settings.whispers.enabled;
}

// ---------------------------------------------------------------------------------------------------------------
// Helpers

function playerNumber(): number | null {
    return typeof Player !== "undefined" && typeof Player.MemberNumber === "number" ? Player.MemberNumber : null;
}

/** A member number from a message's data attribute, via the game's CommonParseInt */
function parseMember(value: string | undefined): number | null {
    return value ? CommonParseInt(value) : null;
}

/** The other person in a whisper: the sender for incoming ones, the target for our own */
function partnerOf(div: HTMLElement): number | null {
    const sender = parseMember(div.dataset.sender);
    const target = parseMember(div.dataset.target);
    if (sender == null) return null;
    return sender === playerNumber() ? target : sender;
}

function roomCharacter(member: number): Character | undefined {
    return typeof ChatRoomCharacter !== "undefined" ? ChatRoomCharacter.find((c) => c.MemberNumber === member) : undefined;
}

function displayName(member: number): string {
    const C = roomCharacter(member);
    if (C) {
        try {
            return CharacterNickname(C);
        } catch {
            return C.Name;
        }
    }
    return tabs.get(member)?.name ?? `#${member}`;
}

function scrollToEnd(): void {
    if (logEl) ElementScrollToEnd(logEl);
}

function mainInput(): HTMLTextAreaElement | null {
    return document.getElementById("InputChat") as HTMLTextAreaElement | null;
}

function resizeChatLog(): void {
    const input = mainInput();
    if (input && typeof ChatRoomInputResize === "function") {
        try {
            ChatRoomInputResize(input);
        } catch {}
    }
}

function findMessage(msgId: string): HTMLElement | null {
    if (!logEl) return null;
    try {
        return (logEl.querySelector(`[msgid="${CSS.escape(msgId)}"]`)?.parentElement as HTMLElement) ?? null;
    } catch {
        return null;
    }
}

// ---------------------------------------------------------------------------------------------------------------
// Tabs

function ensureTab(member: number): WhisperTab {
    let tab = tabs.get(member);
    if (!tab) {
        const log = document.createElement("div");
        log.className = "bcc-tab-log";
        log.dataset.member = String(member);
        log.hidden = true;
        tab = { member, name: displayName(member), log, unread: 0, draft: "", replyId: null, present: !!roomCharacter(member) };
        tabs.set(member, tab);
        buildDock();
        logEl!.appendChild(log);
    }
    return tab;
}

/** Opens (or switches to) the whisper tab for a member */
export function openWhisper(member: number, focus: boolean): void {
    if (!whispersEnabled() || member < 0) return;
    ensureTab(member);
    activate(member, focus);
}

function activate(member: number, focus: boolean): void {
    const tab = tabs.get(member);
    if (!tab) return;
    if (activeMember != null && activeMember !== member && inputEl) {
        const prev = tabs.get(activeMember);
        if (prev) prev.draft = inputEl.value;
    }
    const switching = activeMember !== member;
    activeMember = member;
    for (const t of tabs.values()) t.log.hidden = t.member !== member;
    tab.unread = 0;
    if (settings.whispers.collapsed && focus) setCollapsed(false);
    if (inputEl && switching) {
        inputEl.value = tab.draft;
        autoGrow();
    }
    updatePlaceholder();
    renderReply();
    renderTabs();
    updateVisibility();
    scrollToEnd();
    if (focus) focusInput();
}

function closeTab(member: number): void {
    const tab = tabs.get(member);
    if (!tab) return;
    tab.log.remove();
    tabs.delete(member);
    if (activeMember === member) {
        activeMember = null;
        if (inputEl) inputEl.value = "";
        const next = [...tabs.keys()].pop();
        if (next != null) activate(next, false);
    }
    renderTabs();
    updateVisibility();
}

function totalUnread(): number {
    let n = 0;
    for (const t of tabs.values()) n += t.unread;
    return n;
}

function renderTabs(): void {
    if (!tabBar) return;
    const list = tabBar.querySelector(".bcc-tab-list") as HTMLDivElement;
    list.replaceChildren();
    for (const tab of tabs.values()) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bcc-tab";
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(tab.member === activeMember));
        if (tab.member === activeMember) btn.classList.add("bcc-tab-active");
        if (!tab.present) btn.classList.add("bcc-tab-absent");
        btn.title = tab.present ? `Whisper with ${tab.name} (${tab.member})` : `${tab.name} (${tab.member}) isn't in this room`;

        const name = document.createElement("span");
        name.className = "bcc-tab-name";
        name.textContent = tab.name;
        btn.appendChild(name);

        if (tab.unread > 0) {
            const badge = document.createElement("span");
            badge.className = "bcc-tab-unread";
            badge.textContent = tab.unread > 99 ? "99+" : String(tab.unread);
            btn.appendChild(badge);
        }

        const close = document.createElement("span");
        close.className = "bcc-tab-close";
        close.textContent = "×";
        close.title = "Close this whisper tab";
        close.addEventListener("click", (e) => {
            e.stopPropagation();
            closeTab(tab.member);
        });
        btn.appendChild(close);

        btn.addEventListener("click", () => activate(tab.member, true));
        btn.addEventListener("auxclick", (e) => {
            if (e.button === 1) {
                e.preventDefault();
                closeTab(tab.member);
            }
        });
        list.appendChild(btn);
    }

    const collapse = tabBar.querySelector(".bcc-collapse") as HTMLButtonElement;
    const unread = totalUnread();
    collapse.textContent = settings.whispers.collapsed ? (unread > 0 ? `▴ ${unread}` : "▴") : "▾";
    collapse.title = settings.whispers.collapsed ? "Show the whisper panel" : "Shrink the whisper panel to its tabs";
}

/** Refreshes names and whether each person is still in the room */
function refreshPresence(): void {
    let changed = false;
    for (const tab of tabs.values()) {
        const present = !!roomCharacter(tab.member);
        const name = displayName(tab.member);
        if (present !== tab.present || name !== tab.name) {
            tab.present = present;
            tab.name = name;
            changed = true;
        }
    }
    if (changed) {
        renderTabs();
        updatePlaceholder();
    }
}

function updatePlaceholder(): void {
    if (!inputEl) return;
    const tab = activeMember != null ? tabs.get(activeMember) : undefined;
    inputEl.placeholder = tab ? (tab.present ? `Whisper to ${tab.name}` : `${tab.name} isn't in this room`) : "";
}

function setCollapsed(collapsed: boolean): void {
    settings.whispers.collapsed = collapsed;
    saveSettings();
    if (!collapsed && activeMember != null) {
        const tab = tabs.get(activeMember);
        if (tab) tab.unread = 0;
    }
    updateVisibility();
    renderTabs();
    if (!collapsed) scrollToEnd();
}

function updateVisibility(): void {
    if (!dock) return;
    const show = whispersEnabled() && tabs.size > 0;
    dock.hidden = !show;
    dock.classList.toggle("bcc-collapsed", settings.whispers.collapsed);
    applyDockHeight();
    resizeChatLog();
}

export function applyDockHeight(): void {
    if (!dock) return;
    const pct = CommonClamp(settings.whispers.dockPercent, MIN_DOCK_PERCENT, MAX_DOCK_PERCENT);
    dock.style.height = settings.whispers.collapsed ? "auto" : `${pct}%`;
}

/** Called from the settings screen when the panel is switched on or off */
export function refreshWhisperDock(): void {
    if (!whispersEnabled()) hidePicker();
    updateVisibility();
}

// ---------------------------------------------------------------------------------------------------------------
// Messages

function prependMetadata(div: HTMLElement): void {
    if (
        typeof ChatRoomGetMetadataElem === "function" &&
        div.classList.contains("ChatMessage") &&
        !Array.from(div.children).some((c) => c.classList.contains("chat-room-metadata"))
    ) {
        try {
            div.prepend(ChatRoomGetMetadataElem(div.dataset.time ?? "", div.dataset.sender));
        } catch {}
    }
}

function addToTab(tab: WhisperTab, div: HTMLElement, fromPlayer: boolean): void {
    buildDock();
    const visible = tab.member === activeMember && !settings.whispers.collapsed && !!dock && !dock.hidden;
    const atEnd = !logEl || ElementIsScrolledToEnd(logEl);
    div.removeAttribute("hidden");
    tab.log.appendChild(div);
    while (tab.log.childElementCount > MAX_MESSAGES_PER_TAB) tab.log.firstElementChild?.remove();

    if (activeMember == null) {
        activate(tab.member, false);
    } else if (!visible && !fromPlayer) {
        tab.unread++;
    }
    renderTabs();
    updateVisibility();
    if (tab.member === activeMember && (fromPlayer || atEnd)) scrollToEnd();
}

/** A whisper message, and never a beep (in case another add-on styles beeps as whispers) */
function isWhisper(div: HTMLElement): boolean {
    return div.classList.contains("ChatMessageWhisper") && !div.classList.contains("ChatMessageBeep");
}

/** Moves a whisper out of the room chat into its tab. Returns false if it isn't one we can place. */
function routeWhisper(div: HTMLElement): boolean {
    const member = partnerOf(div);
    if (member == null) return false;
    const tab = ensureTab(member);
    if (tab.name.startsWith("#")) tab.name = displayName(member);
    prependMetadata(div);
    addToTab(tab, div, parseMember(div.dataset.sender) === playerNumber());
    return true;
}

/** A short note shown in a whisper tab only (for example, when a whisper couldn't be sent) */
function notice(member: number, text: string): void {
    const tab = ensureTab(member);
    const div = document.createElement("div");
    div.className = "ChatMessage ChatMessageLocalMessage ChatMessageNonDialogue bcc-notice";
    div.textContent = text;
    addToTab(tab, div, true);
}

// ---------------------------------------------------------------------------------------------------------------
// Sending

function isEmoteLike(msg: string): boolean {
    if (msg.startsWith("*")) return true;
    if (/^\/(me|action|attempt)\s/i.test(msg)) return true;
    return !!(Player?.ChatSettings?.MuStylePoses && msg.startsWith(":") && msg.length > 3);
}

/** In the plain game an emote typed while whispering goes to the whole room. Here it stays a whisper. */
function emoteAsWhisperText(msg: string): string {
    let text = msg.replace(/^\/(me|action)\s+/i, "*").replace(/^\/attempt\s+/i, "*");
    if (Player?.ChatSettings?.MuStylePoses) text = text.replace(/^(:+)/, (_m, c: string) => "*".repeat(c.length));
    return text;
}

/**
 * Runs a send through the game with the room box temporarily holding this message, its reply and its target,
 * then puts the room box back exactly as it was.
 */
function withRoomBoxFor(member: number, text: string, send: () => void): boolean {
    const box = mainInput();
    const tab = tabs.get(member);
    if (!box || !tab) return false;

    const saved = box.value;
    const savedReply = box.getAttribute("reply-id");
    const savedTarget = ChatRoomTargetMemberNumber;
    const historyLength = typeof ChatRoomLastMessage !== "undefined" ? ChatRoomLastMessage.length : 0;

    box.value = text;
    if (tab.replyId) box.setAttribute("reply-id", tab.replyId);
    else box.removeAttribute("reply-id");
    ChatRoomTargetMemberNumber = member;
    sendingFor = member;
    let sent = false;
    try {
        send();
        sent = box.value === "";
    } catch (e) {
        console.error(`[${MOD_FULL_NAME}] Error sending whisper`, e);
    } finally {
        ChatRoomTargetMemberNumber = savedTarget;
        sendingFor = null;
        box.value = saved;
        if (savedReply) {
            box.setAttribute("reply-id", savedReply);
            document.getElementById("chat-room-reply-indicator")?.toggleAttribute("hidden", false);
        } else {
            box.removeAttribute("reply-id");
        }
        // Keep whispers out of the room box's Up/Down history, so one can't be resent to the room by accident
        if (typeof ChatRoomLastMessage !== "undefined" && ChatRoomLastMessage.length > historyLength) {
            ChatRoomLastMessage.splice(historyLength);
            ChatRoomLastMessageIndex = ChatRoomLastMessage.length;
        }
        box.dispatchEvent(new InputEvent("input"));
    }
    return sent;
}

function sendFromPanel(): void {
    if (!inputEl || activeMember == null) return;
    const member = activeMember;
    const tab = tabs.get(member);
    const msg = inputEl.value.trim();
    if (!tab || !msg) return;

    const C = roomCharacter(member);
    if (!C) {
        notice(member, `${tab.name} isn't in this room, so the whisper wasn't sent.`);
        return;
    }
    if (!C.IsPlayer() && typeof ChatRoomOwnerPresenceRule === "function" && ChatRoomOwnerPresenceRule("BlockWhisper", C)) {
        notice(member, "Your owner doesn't allow you to whisper here.");
        return;
    }

    let sent: boolean;
    if (isEmoteLike(msg)) {
        const text = emoteAsWhisperText(msg);
        if (typeof ServerChatMessageMaxLength === "number" && text.length > ServerChatMessageMaxLength) {
            notice(member, "That message is too long to send.");
            return;
        }
        let status = false as ReturnType<typeof ChatRoomSendWhisper>;
        withRoomBoxFor(member, "", () => {
            status = ChatRoomSendWhisper(member, text);
        });
        if (status === "target-gone") notice(member, `${tab.name} isn't in this room, so the whisper wasn't sent.`);
        else if (status === "target-out-of-range") notice(member, `${tab.name} is too far away to whisper to.`);
        sent = status === true;
    } else {
        sent = withRoomBoxFor(member, msg, () => ChatRoomSendChat());
    }

    if (sent) {
        history.push(msg);
        if (history.length > 100) history.shift();
        historyIndex = history.length;
        tab.replyId = null;
        tab.draft = "";
        inputEl.value = "";
        autoGrow();
        renderReply();
    }
}

// ---------------------------------------------------------------------------------------------------------------
// Replies

function renderReply(): void {
    if (!replyBar || !replyText) return;
    const tab = activeMember != null ? tabs.get(activeMember) : undefined;
    if (tab?.replyId && !findMessage(tab.replyId)) tab.replyId = null;
    if (!tab?.replyId) {
        replyBar.hidden = true;
        return;
    }
    let name: string | null = null;
    try {
        name = ChatRoomMessageGetReplyName(tab.replyId, true);
    } catch {}
    replyText.textContent = `Replying to ${name || "a message"}`;
    replyBar.hidden = false;
}

// ---------------------------------------------------------------------------------------------------------------
// Typing box

function autoGrow(): void {
    if (!inputEl) return;
    inputEl.style.height = "auto";
    const lineHeight = parseFloat(getComputedStyle(inputEl).lineHeight) || 20;
    inputEl.style.height = `${Math.min(inputEl.scrollHeight, lineHeight * MAX_INPUT_LINES + 8)}px`;
}

function focusInput(): void {
    // The game moves focus back to its own box when a dialog closes, so focus after it has done that
    setTimeout(() => inputEl?.focus(), 60);
}

function onInputKeyDown(e: KeyboardEvent): void {
    // Keep the game's own shortcuts from acting on keys typed here
    e.stopPropagation();
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        sendFromPanel();
    } else if (e.key === "Escape") {
        const tab = activeMember != null ? tabs.get(activeMember) : undefined;
        if (tab?.replyId) {
            tab.replyId = null;
            renderReply();
        } else {
            inputEl?.blur();
        }
        e.preventDefault();
    } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && inputEl && !inputEl.value.includes("\n") && history.length) {
        if (e.key === "ArrowUp" && historyIndex > 0) historyIndex--;
        else if (e.key === "ArrowDown" && historyIndex < history.length) historyIndex++;
        else return;
        inputEl.value = history[historyIndex] ?? "";
        autoGrow();
        e.preventDefault();
    }
}

// ---------------------------------------------------------------------------------------------------------------
// "New whisper" picker

function hidePicker(): void {
    if (pickerEl) pickerEl.hidden = true;
}

function togglePicker(): void {
    if (!pickerEl) return;
    if (!pickerEl.hidden) {
        hidePicker();
        return;
    }
    pickerEl.replaceChildren();
    const me = playerNumber();
    const people = (typeof ChatRoomCharacter !== "undefined" ? ChatRoomCharacter : []).filter((c) => c.MemberNumber != null && c.MemberNumber !== me);
    if (!people.length) {
        const empty = document.createElement("div");
        empty.className = "bcc-picker-empty";
        empty.textContent = "No one else is in this room";
        pickerEl.appendChild(empty);
    }
    for (const C of people) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "bcc-picker-item";
        b.textContent = `${displayName(C.MemberNumber!)} (${C.MemberNumber})`;
        b.addEventListener("click", () => {
            hidePicker();
            openWhisper(C.MemberNumber!, true);
        });
        pickerEl.appendChild(b);
    }
    pickerEl.hidden = false;
}

// ---------------------------------------------------------------------------------------------------------------
// Building the panel

function buildDock(): void {
    if (dock) return;

    dock = document.createElement("div");
    dock.id = DOCK_ID;
    dock.hidden = true;
    dock.setAttribute("role", "region");
    dock.setAttribute("aria-label", "Whispers");

    const grip = document.createElement("div");
    grip.className = "bcc-grip";
    grip.title = "Drag to resize the whisper panel. Double-click to reset.";
    attachGrip(grip);

    tabBar = document.createElement("div");
    tabBar.className = "bcc-tabbar";
    const list = document.createElement("div");
    list.className = "bcc-tab-list";
    list.setAttribute("role", "tablist");
    const add = document.createElement("button");
    add.type = "button";
    add.className = "bcc-add";
    add.textContent = "+";
    add.title = "Whisper to someone in this room";
    add.addEventListener("click", (e) => {
        e.stopPropagation();
        togglePicker();
    });
    const collapse = document.createElement("button");
    collapse.type = "button";
    collapse.className = "bcc-collapse";
    collapse.addEventListener("click", () => setCollapsed(!settings.whispers.collapsed));
    pickerEl = document.createElement("div");
    pickerEl.className = "bcc-picker";
    pickerEl.hidden = true;
    tabBar.append(list, add, collapse, pickerEl);

    logEl = document.createElement("div");
    logEl.id = LOG_ID;
    logEl.className = "scroll-box";
    logEl.setAttribute("role", "log");

    replyBar = document.createElement("div");
    replyBar.className = "bcc-reply";
    replyBar.hidden = true;
    replyText = document.createElement("span");
    replyText.className = "bcc-reply-text";
    const replyClose = document.createElement("button");
    replyClose.type = "button";
    replyClose.className = "bcc-reply-close";
    replyClose.textContent = "×";
    replyClose.title = "Cancel the reply";
    replyClose.addEventListener("click", () => {
        const tab = activeMember != null ? tabs.get(activeMember) : undefined;
        if (tab) tab.replyId = null;
        renderReply();
    });
    replyBar.append(replyText, replyClose);

    const bot = document.createElement("div");
    bot.id = BOT_ID;
    inputEl = document.createElement("textarea");
    inputEl.id = INPUT_ID;
    inputEl.rows = 1;
    inputEl.maxLength = 10000;
    inputEl.autocomplete = "off";
    inputEl.setAttribute("enterkeyhint", "send");
    inputEl.addEventListener("keydown", onInputKeyDown);
    inputEl.addEventListener("keyup", (e) => e.stopPropagation());
    inputEl.addEventListener("input", autoGrow);
    const send = document.createElement("button");
    send.type = "button";
    send.id = SEND_ID;
    send.className = "chat-room-button";
    send.title = "Send whisper";
    send.setAttribute("aria-label", "Send whisper");
    send.addEventListener("click", () => {
        sendFromPanel();
        inputEl?.focus();
    });
    bot.append(inputEl, send);

    dock.append(grip, tabBar, logEl, replyBar, bot);
    document.addEventListener("click", (e) => {
        if (pickerEl && !pickerEl.hidden && !pickerEl.contains(e.target as Node)) hidePicker();
    });

    if (typeof ResizeObserver === "function") {
        new ResizeObserver(() => resizeChatLog()).observe(dock);
    }
}

function attachGrip(grip: HTMLDivElement): void {
    let dragging = false;
    grip.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || settings.whispers.collapsed) return;
        dragging = true;
        grip.setPointerCapture(e.pointerId);
        grip.classList.add("bcc-dragging");
        e.preventDefault();
    });
    grip.addEventListener("pointermove", (e) => {
        if (!dragging || !dock?.parentElement) return;
        const rect = dock.parentElement.getBoundingClientRect();
        if (rect.height <= 0) return;
        const pct = ((rect.bottom - e.clientY) / rect.height) * 100;
        settings.whispers.dockPercent = CommonClamp(Math.round(pct), MIN_DOCK_PERCENT, MAX_DOCK_PERCENT);
        applyDockHeight();
    });
    const end = (e: PointerEvent) => {
        if (!dragging) return;
        dragging = false;
        grip.classList.remove("bcc-dragging");
        try {
            grip.releasePointerCapture(e.pointerId);
        } catch {}
        saveSettings();
    };
    grip.addEventListener("pointerup", end);
    grip.addEventListener("pointercancel", end);
    grip.addEventListener("dblclick", () => {
        settings.whispers.dockPercent = DEFAULT_DOCK_PERCENT;
        saveSettings();
        applyDockHeight();
    });
}

// ---------------------------------------------------------------------------------------------------------------
// Fitting into the game's chat column

let observedLog: HTMLElement | null = null;
const logObserver = new MutationObserver((records) => {
    for (const r of records) {
        if (r.type === "attributes") {
            mirrorLogAttributes();
            continue;
        }
        if (!whispersEnabled()) continue;
        for (const node of r.addedNodes) {
            // Whispers added some other way than ChatRoomAppendChat (for example by another mod)
            if (node instanceof HTMLElement && isWhisper(node) && node.parentElement === observedLog) {
                routeWhisper(node);
            }
        }
    }
});

/** The game styles messages through the room log's data attributes (timestamps, colour names, theme...) */
function mirrorLogAttributes(): void {
    const room = document.getElementById("TextAreaChatLog");
    if (!room || !logEl) return;
    for (const a of Array.from(logEl.attributes)) {
        if (a.name.startsWith("data-") && !room.hasAttribute(a.name)) logEl.removeAttribute(a.name);
    }
    for (const a of Array.from(room.attributes)) {
        if (a.name.startsWith("data-") && logEl.getAttribute(a.name) !== a.value) logEl.setAttribute(a.name, a.value);
    }
}

/**
 * Matches the panel's text to the room chat's, whatever sets it (the game's own size setting,
 * Better Chat's text size, or another mod such as Quality of Club).
 */
function syncFontToRoom(): void {
    const room = document.getElementById("TextAreaChatLog");
    const box = mainInput();
    if (room && logEl) {
        const size = getComputedStyle(room).fontSize;
        if (size && logEl.style.fontSize !== size) logEl.style.fontSize = size;
        // Tab names a little smaller than the chat text
        const px = parseFloat(size);
        const tabSize = Number.isFinite(px) ? `${Math.round(px * TAB_TEXT_SCALE * 10) / 10}px` : "";
        if (tabBar && tabSize && tabBar.style.fontSize !== tabSize) tabBar.style.fontSize = tabSize;
    }
    if (box && inputEl) {
        const size = getComputedStyle(box).fontSize;
        if (size && inputEl.style.fontSize !== size) {
            inputEl.style.fontSize = size;
            autoGrow();
        }
    }
}

/** Puts the panel into the chat column, after the room's typing box. The game may rebuild the column. */
function mount(): void {
    const column = document.getElementById("chat-room-div");
    if (!column) return;
    buildDock();
    if (dock!.parentElement !== column) {
        column.appendChild(dock!);
        updateVisibility();
        renderTabs();
        copyChatStyles();
        syncFontToRoom();
    }
    const room = document.getElementById("TextAreaChatLog");
    if (room && room !== observedLog) {
        logObserver.disconnect();
        observedLog = room;
        logObserver.observe(room, { childList: true, attributes: true });
        mirrorLogAttributes();
    }
}

// The game's message styles are written for its own elements' ids. Copying the rules with our ids swapped in
// makes whispers in the panel look exactly as they would in the room chat, including chat themes and other mods' styles.
const ID_MAP: [RegExp, string][] = [
    [/#TextAreaChatLog(?![\w-])/g, `#${LOG_ID}`],
    [/#InputChat(?![\w-])/g, `#${INPUT_ID}`],
    [/#chat-room-bot(?![\w-])/g, `#${BOT_ID}`],
    [/#chat-room-send(?![\w-])/g, `#${SEND_ID}`],
];
const ID_TEST = /#(TextAreaChatLog|InputChat|chat-room-bot|chat-room-send)(?![\w-])/;
let copySheet: CSSStyleSheet | null = null;
let copyStyleEl: HTMLStyleElement | null = null;

function copyRules(rules: CSSRuleList, seen: Set<string>): void {
    for (const rule of Array.from(rules)) {
        if (rule instanceof CSSImportRule) {
            try {
                if (rule.styleSheet) copyRules(rule.styleSheet.cssRules, seen);
            } catch {}
            continue;
        }
        copyRuleText(rule.cssText, seen);
    }
}

function copyRuleText(text: string, seen: Set<string>): void {
    if (!ID_TEST.test(text)) return;
    let copy = text;
    for (const [re, id] of ID_MAP) copy = copy.replace(re, id);
    if (seen.has(copy)) return;
    seen.add(copy);
    try {
        copySheet!.insertRule(copy, copySheet!.cssRules.length);
    } catch {}
}

function copyChatStyles(): void {
    if (!copyStyleEl || !copyStyleEl.isConnected) {
        copyStyleEl = document.createElement("style");
        copyStyleEl.id = "bcc-copied-chat-styles";
        document.head.appendChild(copyStyleEl);
        copySheet = copyStyleEl.sheet;
    }
    if (!copySheet) return;
    // Rebuilt from scratch each time, so a stylesheet another mod removes (a theme switched off) stops applying here too.
    while (copySheet.cssRules.length) copySheet.deleteRule(copySheet.cssRules.length - 1);
    const seen = new Set<string>();
    const own = new Set(Array.from(document.querySelectorAll<HTMLStyleElement>('style[id^="bcc-"]')).map((s) => s.sheet));
    const read = new Set<CSSStyleSheet>();
    for (const sheet of Array.from(document.styleSheets)) {
        if (own.has(sheet)) continue;
        try {
            copyRules(sheet.cssRules, seen);
            read.add(sheet);
        } catch {
            // A stylesheet linked from another site can't be read through the page: see below
        }
    }
    // Mods such as Themed link their stylesheets from their own sites, and the browser won't let us read those rules.
    // Fetching the same file ourselves (GitHub and GitLab Pages allow it) gets a copy we can read.
    for (const link of Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="stylesheet"][href]'))) {
        if (link.sheet && read.has(link.sheet)) continue;
        for (const text of remoteRules(link.href) ?? []) copyRuleText(text, seen);
    }
}

const remoteSheets = new Map<string, string[] | null | "loading">();

/** A readable copy of another site's stylesheet: null until it has loaded, or for good if it can't be fetched. */
function remoteRules(href: string): string[] | null {
    const known = remoteSheets.get(href);
    if (known !== undefined) return known === "loading" ? null : known;
    remoteSheets.set(href, "loading");
    fetch(href, { mode: "cors", credentials: "omit" })
        .then((response) => (response.ok ? response.text() : Promise.reject(new Error(String(response.status)))))
        .then((text) => {
            remoteSheets.set(href, parseSheet(text));
            scheduleCopyStyles();
        })
        .catch(() => remoteSheets.set(href, null));
    return null;
}

/** The rules in a stylesheet's text, each as its own text. */
function parseSheet(text: string): string[] | null {
    const texts = (rules: CSSRuleList) => Array.from(rules, (rule) => rule.cssText);
    try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(text);
        return texts(sheet.cssRules);
    } catch {}
    // Browsers without constructable stylesheets: parse it in a style element that never applies
    const style = document.createElement("style");
    style.id = "bcc-parse";
    style.media = "not all";
    style.textContent = text;
    try {
        document.head.appendChild(style);
        return style.sheet ? texts(style.sheet.cssRules) : null;
    } catch {
        return null;
    } finally {
        style.remove();
    }
}

let copyTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleCopyStyles(): void {
    if (copyTimer) return;
    copyTimer = setTimeout(() => {
        copyTimer = null;
        copyChatStyles();
        syncFontToRoom();
    }, 250);
}

const OWN_STYLES = `
#${DOCK_ID} {
    display: flex;
    flex-direction: column;
    flex: 0 0 auto;
    min-height: 0;
    box-sizing: border-box;
    position: relative;
    border-top: 1px solid var(--tmd-accent, rgba(128, 128, 128, 0.45));
}
#${DOCK_ID}[hidden] { display: none; }
#${DOCK_ID} .bcc-grip {
    touch-action: none;
    position: absolute;
    left: 0; right: 0; top: -5px;
    height: 9px;
    cursor: row-resize;
    z-index: 2;
}
#${DOCK_ID} .bcc-grip:hover, #${DOCK_ID} .bcc-grip.bcc-dragging {
    background: linear-gradient(transparent 3px, rgba(100, 180, 255, 0.85) 3px, rgba(100, 180, 255, 0.85) 6px, transparent 6px);
}
#${DOCK_ID}.bcc-collapsed .bcc-grip { cursor: default; background: none; }
#${DOCK_ID} .bcc-tabbar {
    color: var(--tmd-text, #eee);
    display: flex;
    align-items: flex-start;
    gap: 4px;
    position: relative;
    font-size: 0.8em;
    padding: 3px 0;
    flex: 0 0 auto;
}
#${DOCK_ID} .bcc-tab-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    flex: 1 1 auto;
    min-width: 0;
}
#${DOCK_ID} .bcc-tab, #${DOCK_ID} .bcc-add, #${DOCK_ID} .bcc-collapse {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    padding: 0.15em 0.5em;
    border-radius: 4px;
    border: 1px solid var(--tmd-accent, rgba(128, 128, 128, 0.5));
    background: var(--tmd-element, rgba(128, 128, 128, 0.18));
    color: inherit;
    font: inherit;
    cursor: pointer;
    white-space: nowrap;
    flex: 0 0 auto;
}
#${DOCK_ID} .bcc-tab:hover, #${DOCK_ID} .bcc-add:hover, #${DOCK_ID} .bcc-collapse:hover { background: var(--tmd-element-hover, rgba(128, 128, 128, 0.32)); }
#${DOCK_ID} .bcc-tab-active {
    background: color-mix(in srgb, var(--tmd-accent, rgb(100, 160, 255)) 35%, transparent);
    border-color: var(--tmd-accent-hover, rgba(100, 160, 255, 0.9));
}
#${DOCK_ID} .bcc-tab-name { max-width: 9em; overflow: hidden; text-overflow: ellipsis; }
#${DOCK_ID} .bcc-tab-absent .bcc-tab-name { opacity: 0.55; text-decoration: line-through; }
#${DOCK_ID} .bcc-tab-unread {
    background: #d9534f;
    color: #fff;
    border-radius: 0.8em;
    padding: 0 0.45em;
    font-size: 0.85em;
    line-height: 1.4;
}
#${DOCK_ID} .bcc-tab-close { opacity: 0.6; padding: 0.1em 0.35em; margin: -0.1em -0.35em -0.1em 0; }
#${DOCK_ID} .bcc-tab-close:hover { opacity: 1; }
#${DOCK_ID} .bcc-picker {
    position: absolute;
    right: 0;
    bottom: 100%;
    z-index: 5;
    display: flex;
    flex-direction: column;
    max-height: 18em;
    overflow-y: auto;
    min-width: 12em;
    background: var(--tmd-element, #222831);
    color: var(--tmd-text, #eee);
    border: 1px solid var(--tmd-accent, rgba(128, 128, 128, 0.7));
    border-radius: 4px;
    padding: 3px;
}
#${DOCK_ID} .bcc-picker[hidden] { display: none; }
#${DOCK_ID} .bcc-picker-item {
    text-align: left;
    background: none;
    border: none;
    color: inherit;
    font: inherit;
    padding: 0.35em 0.6em;
    cursor: pointer;
    border-radius: 3px;
}
#${DOCK_ID} .bcc-picker-item:hover { background: color-mix(in srgb, var(--tmd-accent, rgb(100, 160, 255)) 35%, transparent); }
#${DOCK_ID} .bcc-picker-empty { padding: 0.35em 0.6em; opacity: 0.7; }
#${DOCK_ID} #${LOG_ID} {
    flex: 1 1 0;
    height: auto;
    min-height: 0;
    margin: 0;
    overflow-x: hidden;
}
#${LOG_ID} .bcc-tab-log[hidden] { display: none; }
#${LOG_ID} .bcc-notice { font-style: italic; opacity: 0.85; }
/* The game greys and italicises whispers to set them apart from room chat. Everything here is a whisper, so use the room chat's own text style. */
#${LOG_ID} .ChatMessageWhisper { font-style: normal; color: inherit; }
#${DOCK_ID} .bcc-reply {
    color: var(--tmd-text, #eee);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.8em;
    padding: 2px 4px;
    flex: 0 0 auto;
}
#${DOCK_ID} .bcc-reply[hidden] { display: none; }
#${DOCK_ID} .bcc-reply-close { background: none; border: none; color: inherit; font: inherit; cursor: pointer; }
#${DOCK_ID} #${BOT_ID} {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    flex: 0 0 auto;
    margin-top: var(--gap-size, 3px);
}
#${DOCK_ID} #${INPUT_ID} {
    flex: 1 1 auto;
    resize: none;
    min-height: var(--button-size, 1.6em);
    box-sizing: border-box;
    font: inherit;
}
#${DOCK_ID} #${SEND_ID} {
    position: relative;
    flex: 0 0 auto;
    width: var(--button-size, 2.2em);
    height: var(--button-size, 2.2em);
    padding: 0;
    border: none;
    background: none;
    cursor: pointer;
}
#${DOCK_ID}.bcc-collapsed #${LOG_ID},
#${DOCK_ID}.bcc-collapsed .bcc-reply,
#${DOCK_ID}.bcc-collapsed #${BOT_ID} { display: none; }
`;

// ---------------------------------------------------------------------------------------------------------------
// Hooks

export function initWhisperDock(): void {
    const style = document.createElement("style");
    style.id = "bcc-whisper-styles";
    style.textContent = OWN_STYLES;
    document.head.appendChild(style);

    buildDock();

    // Route whispers (and the game's notes about a whisper sent from the panel) after the game has added them
    hook("ChatRoomAppendChat", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const result = next(args);
        const div = args[0];
        if (whispersEnabled() && div instanceof HTMLElement) {
            if (isWhisper(div)) {
                routeWhisper(div);
            } else if (sendingFor != null && div.classList.contains("ChatMessageLocalMessage")) {
                addToTab(ensureTab(sendingFor), div, true);
            }
        }
        return result;
    });

    // The room box is always public: choosing to whisper someone opens their tab instead
    hook("ChatRoomSetTarget", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        const member = args[0];
        if (whispersEnabled() && typeof member === "number" && member >= 0) {
            openWhisper(member, true);
            return next([-1]);
        }
        return next(args);
    });

    // Replying to a whisper replies from its tab
    hook("ChatRoomMessageSetReply", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        const msgId = args[0];
        const el = typeof msgId === "string" && whispersEnabled() ? findMessage(msgId) : null;
        if (el) {
            const member = partnerOf(el);
            const tab = member != null ? tabs.get(member) : undefined;
            if (tab) {
                tab.replyId = msgId;
                activate(tab.member, true);
                return;
            }
        }
        return next(args);
    });

    // Let the game find whispers that now live in the panel (reply previews and the like)
    hook("ChatRoomMessageGetById", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const found = next(args);
        if (found || typeof args[0] !== "string") return found;
        return findMessage(args[0]);
    });

    // Keep the panel in the chat column, and names and presence up to date
    let lastPresence = 0;
    let lastFontSync = 0;
    hook("ChatRoomRun", HookPriority.OBSERVE, (args, next) => {
        const result = next(args);
        mount();
        const now = Date.now();
        if (now - lastFontSync > 250) {
            lastFontSync = now;
            syncFontToRoom();
        }
        if (now - lastPresence > 1000) {
            lastPresence = now;
            refreshPresence();
        }
        return result;
    });

    // Clicking a name (or the reply arrow) in the chat opens that person's whisper tab,
    // instead of putting "/whisper" into the room box
    document.addEventListener(
        "click",
        (e) => {
            if (!whispersEnabled()) return;
            const target = e.target as HTMLElement | null;
            const button = target?.closest?.(".ChatMessageName, .ReplyButton") as HTMLElement | null;
            if (!button) return;
            const message = button.parentElement;
            if (!message?.classList.contains("ChatMessage")) return;
            // Beeps shown in the chat have the same reply arrow; that one must keep replying by beep
            if (message.classList.contains("ChatMessageBeep")) return;
            if (button.classList.contains("ReplyButton") && !message.classList.contains("ChatMessageWhisper")) return;
            if (!message.closest(`#TextAreaChatLog, #${LOG_ID}`)) return;
            const sender = parseMember(message.dataset.sender);
            const member = message.classList.contains("ChatMessageWhisper") ? partnerOf(message) : sender;
            if (member == null || member === playerNumber()) return;
            if (!roomCharacter(member)) return; // let the game report that they're not here
            e.stopImmediatePropagation();
            e.preventDefault();
            openWhisper(member, true);
        },
        true,
    );

    // Other mods may add styles later; copy any new chat rules
    new MutationObserver(() => scheduleCopyStyles()).observe(document.head, { childList: true });

    // If a whisper target was already set the old way, move it into a tab
    if (whispersEnabled() && typeof ChatRoomTargetMemberNumber === "number" && ChatRoomTargetMemberNumber >= 0) {
        const member = ChatRoomTargetMemberNumber;
        try {
            ChatRoomSetTarget(member);
        } catch {}
    }

    mount();
}
