import {
    settings, saveSettings, CHAT_FONT_SIZES, NAME_SIZES, DEFAULT_SPLIT_PERCENT, MIN_SPLIT_PERCENT, MAX_SPLIT_PERCENT,
    MIN_DOCK_PERCENT, MAX_DOCK_PERCENT,
} from "../settings";
import { applyChatDimensions, setSplitPercent, getChatFontSize, setChatFontSize, qocResizerInCharge, qocFontInCharge } from "../modules/resizer";
import { applyDockHeight, refreshWhisperDock } from "../modules/whisperDock";
import { getNameSize, setNameSize, setNameReadable, nameSizeSupported } from "../modules/characterNames";
import { MOD_FULL_NAME, VERSION, REPOSITORY } from "../sdk";

const ROOT_ID = "bcc-settings";

const CSS = `
#${ROOT_ID} {
    position: fixed; inset: 0; z-index: 100;
    background: #191f2b; color: #e0e6ed;
    display: flex; justify-content: center; align-items: center;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    user-select: none;
}
#${ROOT_ID} .bcc-s-wrap { width: min(92vw, 1100px); height: min(92vh, 860px); display: flex; flex-direction: column; gap: 14px; }
#${ROOT_ID} .bcc-s-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; border-bottom: 1px solid rgba(80,100,140,.35); }
#${ROOT_ID} .bcc-s-title { font-size: 24px; font-weight: bold; color: #64b5f6; }
#${ROOT_ID} .bcc-s-sub { font-size: 13px; color: #90a4ae; margin-top: 4px; }
#${ROOT_ID} .bcc-s-back { padding: 10px 22px; background: rgba(220,50,50,.85); border: 1px solid #ef5350; color: #fff; font-size: 15px; font-weight: bold; border-radius: 6px; cursor: pointer; }
#${ROOT_ID} .bcc-s-back:hover { background: #d32f2f; }
#${ROOT_ID} .bcc-s-body { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; padding-right: 6px; }
#${ROOT_ID} .bcc-s-card { background: rgba(30,36,48,.85); border: 1px solid rgba(80,100,140,.35); border-radius: 8px; padding: 14px 20px; }
#${ROOT_ID} .bcc-s-card h2 { font-size: 17px; margin: 0; color: #64b5f6; }
#${ROOT_ID} .bcc-s-card p { font-size: 13px; color: #90a4ae; margin: 4px 0 0; line-height: 1.45; }
#${ROOT_ID} .bcc-s-row { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 10px 0; border-bottom: 1px solid rgba(80,100,140,.2); cursor: pointer; }
#${ROOT_ID} .bcc-s-row:last-child { border-bottom: none; }
#${ROOT_ID} .bcc-s-row b { font-size: 15px; }
#${ROOT_ID} .bcc-s-switch { width: 48px; height: 26px; border-radius: 13px; position: relative; flex-shrink: 0; background: rgba(60,70,90,.7); border: 1px solid rgba(80,100,140,.4); transition: background .2s; }
#${ROOT_ID} .bcc-s-switch::after { content: ""; position: absolute; top: 2px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: left .2s; }
#${ROOT_ID} .bcc-s-switch.on { background: #1976d2; border-color: #42a5f5; }
#${ROOT_ID} .bcc-s-switch.on::after { left: 24px; }
#${ROOT_ID} .bcc-s-slider { display: flex; align-items: center; gap: 20px; margin-top: 12px; }
#${ROOT_ID} .bcc-s-slider input { flex: 1; accent-color: #2196f3; cursor: pointer; }
#${ROOT_ID} .bcc-s-value { min-width: 230px; text-align: right; font-weight: bold; color: #64b5f6; font-size: 15px; }
#${ROOT_ID} .bcc-s-ticks { display: flex; justify-content: space-between; font-size: 11px; color: #8fa0b5; margin-top: 4px; margin-right: 250px; }
#${ROOT_ID} .bcc-s-note { margin-top: 10px; padding: 8px 12px; border-radius: 6px; background: rgba(255,193,7,.12); border: 1px solid rgba(255,193,7,.45); color: #ffe082; font-size: 13px; }
#${ROOT_ID} .bcc-s-disabled { opacity: .45; pointer-events: none; }
#${ROOT_ID} .bcc-s-foot { font-size: 12px; color: #8fa0b5; text-align: center; }
#${ROOT_ID} .bcc-s-foot a { color: #64b5f6; }
`;

let root: HTMLDivElement | null = null;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}

function card(title: string, desc: string): HTMLDivElement {
    const c = el("div", "bcc-s-card");
    c.append(el("h2", undefined, title), el("p", undefined, desc));
    return c;
}

function toggleRow(title: string, desc: string, get: () => boolean, set: (v: boolean) => void): HTMLDivElement {
    const row = el("div", "bcc-s-row");
    const text = el("div");
    text.append(el("b", undefined, title), el("p", undefined, desc));
    const sw = el("div", "bcc-s-switch");
    sw.classList.toggle("on", get());
    row.append(text, sw);
    row.addEventListener("click", () => {
        set(!get());
        render();
    });
    return row;
}

function slider(min: number, max: number, value: number, label: (v: number) => string, onInput: (v: number) => void, onChange: (v: number) => void): HTMLDivElement {
    const box = el("div", "bcc-s-slider");
    const input = el("input");
    input.type = "range";
    input.min = String(min);
    input.max = String(max);
    input.step = "1";
    input.value = String(value);
    const out = el("div", "bcc-s-value", label(value));
    input.addEventListener("input", () => {
        out.textContent = label(Number(input.value));
        onInput(Number(input.value));
    });
    input.addEventListener("change", () => onChange(Number(input.value)));
    box.append(input, out);
    return box;
}

function render(): void {
    if (!root) return;
    const scrollTop = root.querySelector(".bcc-s-body")?.scrollTop ?? 0;
    root.replaceChildren();

    const wrap = el("div", "bcc-s-wrap");
    const head = el("div", "bcc-s-head");
    const titles = el("div");
    titles.append(el("div", "bcc-s-title", MOD_FULL_NAME), el("div", "bcc-s-sub", "Whispers in their own panel, a resizable chat and adjustable text size."));
    const back = el("button", "bcc-s-back", "Back");
    back.addEventListener("click", () => void PreferenceSubscreenExit());
    head.append(titles, back);

    const body = el("div", "bcc-s-body");

    // Whispers
    const w = card(
        "Whisper panel",
        "Whispers go into a panel under the room chat, with a tab for each person and a typing box of its own. The room chat's typing box is then always public. Click a name in the chat, use Whisper on a character, or press + in the panel to start one.",
    );
    w.append(
        toggleRow("Separate whispers from room chat", "When off, whispers stay in the room chat as the game normally shows them.", () => settings.whispers.enabled, (v) => {
            settings.whispers.enabled = v;
            saveSettings();
            refreshWhisperDock();
        }),
    );
    const dockSlider = slider(
        MIN_DOCK_PERCENT, MAX_DOCK_PERCENT, settings.whispers.dockPercent,
        (v) => `Panel height: ${v}% of the chat`,
        (v) => {
            settings.whispers.dockPercent = v;
            applyDockHeight();
        },
        (v) => {
            settings.whispers.dockPercent = v;
            saveSettings();
            applyDockHeight();
        },
    );
    if (!settings.whispers.enabled) dockSlider.classList.add("bcc-s-disabled");
    w.append(dockSlider);
    const wp = el("p", undefined, "You can also drag the top edge of the panel. Emotes typed in the panel (*, /me) are whispered rather than shown to the whole room.");
    w.append(wp);
    body.append(w);

    // Room messages
    const m = card("Room messages", "How the room chat shows people coming and going.");
    m.append(
        toggleRow(
            "Show member numbers when people enter and leave",
            'Adds the number to the "entered", "left" and "disconnected" lines, for example "(Helia #123456 entered.)", so alts and look-alike names are easy to tell apart.',
            () => settings.roomMessages.memberNumbers,
            (v) => {
                settings.roomMessages.memberNumbers = v;
                saveSettings();
            },
        ),
    );
    body.append(m);

    // Split
    const qoc = qocResizerInCharge();
    const s = card("Chat width", "Share the screen between the characters and the chat. Busy rooms are laid out in up to four rows so everyone stays as large as possible.");
    if (qoc) {
        s.append(el("div", "bcc-s-note", "Quality of Club's chat resizer is switched on, so it is managing the chat width. Turn it off in Quality of Club's settings to use this one."));
    }
    const splitBox = el("div");
    splitBox.append(
        toggleRow("Resizable chat", "When off, the game's own 50/50 layout is used.", () => settings.resizer.enabled, (v) => {
            settings.resizer.enabled = v;
            saveSettings();
            applyChatDimensions();
        }),
        toggleRow("Show the drag bar in chat rooms", "A thin bar between the characters and the chat that you can drag. Double-click it to reset.", () => settings.resizer.showDivider, (v) => {
            settings.resizer.showDivider = v;
            saveSettings();
            applyChatDimensions();
        }),
    );
    const split = slider(
        MIN_SPLIT_PERCENT, MAX_SPLIT_PERCENT, settings.resizer.splitPercent || DEFAULT_SPLIT_PERCENT,
        (v) => `${v}% characters / ${100 - v}% chat`,
        (v) => setSplitPercent(v, false),
        (v) => setSplitPercent(v),
    );
    if (!settings.resizer.enabled) split.classList.add("bcc-s-disabled");
    splitBox.append(split);
    if (qoc) splitBox.classList.add("bcc-s-disabled");
    s.append(splitBox);
    body.append(s);

    // Text size
    const t = card("Chat text size", "Size of the chat messages and typing boxes, including the whisper panel. Large is the game's own size.");
    if (qocFontInCharge()) {
        t.append(el("div", "bcc-s-note", "Quality of Club is scaling the chat text, so its setting is used. Set Quality of Club's chat text size back to Large to use this one."));
    }
    const fontSlider = slider(
        0, CHAT_FONT_SIZES.length - 1, getChatFontSize(),
        (v) => CHAT_FONT_SIZES[v].label,
        (v) => setChatFontSize(v, false),
        (v) => setChatFontSize(v),
    );
    t.append(fontSlider);
    const ticks = el("div", "bcc-s-ticks");
    for (const size of CHAT_FONT_SIZES) ticks.append(el("span", undefined, size.label.replace(" (game default)", "")));
    t.append(ticks);
    body.append(t);

    // Name size
    const n = card("Character names", "Size of the names under people in the room. Larger names help most in busy rooms, where everyone is drawn smaller. A long name stops growing before it runs into the person next to it. The map view keeps its own name tags.");
    const nameBox = el("div");
    nameBox.append(
        slider(0, NAME_SIZES.length - 1, getNameSize(), (v) => NAME_SIZES[v].label, (v) => setNameSize(v, false), (v) => setNameSize(v)),
    );
    const nameTicks = el("div", "bcc-s-ticks");
    for (const size of NAME_SIZES) nameTicks.append(el("span", undefined, size.label.replace(" (game default)", "")));
    nameBox.append(nameTicks);
    nameBox.append(
        toggleRow("Improve readability", "Puts a dark outline around each name, and lightens names whose colour is too dark to read. They keep their hue, so a dark red name turns a lighter red. Only you see the difference.", () => settings.nameReadable, setNameReadable),
    );
    if (!nameSizeSupported()) {
        n.append(el("div", "bcc-s-note", "This needs version R135 of the game or later."));
        nameBox.classList.add("bcc-s-disabled");
    }
    n.append(nameBox);
    body.append(n);

    const foot = el("div", "bcc-s-foot");
    foot.append(`${MOD_FULL_NAME} v${VERSION} · `);
    const link = el("a", undefined, "Source and updates");
    link.href = REPOSITORY;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    foot.append(link);
    body.append(foot);

    wrap.append(head, body);
    root.append(wrap);
    const newBody = root.querySelector(".bcc-s-body");
    if (newBody) newBody.scrollTop = scrollTop;
}

function open(): void {
    close();
    if (!document.getElementById(`${ROOT_ID}-css`)) {
        const style = document.createElement("style");
        style.id = `${ROOT_ID}-css`;
        style.textContent = CSS;
        document.head.appendChild(style);
    }
    root = document.createElement("div");
    root.id = ROOT_ID;
    document.body.appendChild(root);
    render();
}

function close(): void {
    root?.remove();
    root = null;
}

const ICON =
    "data:image/svg+xml," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2b2b2b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg>`,
    );

export function registerSettingsScreen(): void {
    if (typeof PreferenceRegisterExtensionSetting !== "function") return;
    PreferenceRegisterExtensionSetting({
        Identifier: "BetterChat",
        ButtonText: MOD_FULL_NAME,
        Image: ICON,
        load: open,
        run: () => {},
        click: () => {},
        exit: () => {
            close();
            return true;
        },
        unload: close,
    });
}
