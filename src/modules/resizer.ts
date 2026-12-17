import {
    settings, saveSettings, qocResizerEnabled, DEFAULT_SPLIT_PERCENT,
    MIN_SPLIT_PERCENT, MAX_SPLIT_PERCENT, CHAT_FONT_SIZES, DEFAULT_CHAT_FONT_SIZE,
} from "../settings";
import { hook, HookPriority, isModLoaded } from "../sdk";

let dividerElement: HTMLDivElement | null = null;
let isDragging = false;

const ACTIVE_CLASS = "bcc-resizer-active";
const FONT_CLASS = "bcc-chat-font";

/**
 * Quality of Club can carry the same resizer. If it is loaded with its resizer switched on, Better Chat's
 * stands down (its hooks pass straight through), so the two never fight over the same game functions.
 */
export function qocResizerInCharge(): boolean {
    // QoC 1.3.0 and later have no resizer, so also check that its resizer code is actually running
    return isModLoaded("QoC") && !!document.getElementById("qoc-resizer-styles") && qocResizerEnabled();
}

/**
 * R135 changed how the room view draws a character. DrawCharacter now takes an options object and draws the
 * status bubble, arousal meter and game overlay itself, following the room's "hide names and icons" setting.
 * R134 and older take a boolean in that place and need DrawStatus called separately.
 */
let drawOptionsSupported: boolean | null = null;
function usesDrawOptions(): boolean {
    if (drawOptionsSupported === null) {
        const m = /^R(\d+)/.exec(typeof GameVersion === "string" ? GameVersion : "");
        drawOptionsSupported = m ? Number(m[1]) >= 135 : false;
    }
    return drawOptionsSupported;
}

/** Draws one character in the room view the same way the running version of BC does */
function drawRoomCharacter(C: Character, x: number, y: number, zoom: number): void {
    if (usesDrawOptions()) {
        // Mirrors R135's ChatRoomCharacterViewDraw
        const hide = typeof ChatRoomHideIconState === "number" ? ChatRoomHideIconState : 0;
        const showIcons = hide <= 1;  // ChatRoomHideIconStateType.NO_ICONS
        (DrawCharacter as (...args: unknown[]) => void)(C, x, y, zoom, {
            drawName: hide <= 2,  // ChatRoomHideIconStateType.NO_AROUSAL_BAR
            drawStatusBubble: true,
            drawArousalMeter: showIcons,
            drawOverlay: showIcons,
        });
    } else {
        DrawCharacter(C, x, y, zoom);
        DrawStatus(C, x, y, zoom);
    }
    if (C.MemberNumber != null) {
        ChatRoomCharacterViewDrawOverlay(C as OnlineCharacter, x, y, zoom);
    }
}

/** The (top, height) bands BC picks for its screen filters by character count: 0-2, 3, 4 and 5 people */
const BC_SCREEN_FILTER_BANDS: ReadonlyArray<readonly [number, number]> = [[0, 1000], [50, 900], [150, 700], [250, 500]];

/**
 * Where BC's arousal and vibrator screen filters should go while the resizer lays the room out:
 * from the top of the first row to the bottom of the last, as drawn this frame. Returns null (leave
 * BC's band alone) outside the character view, before a layout exists, or for a band BC's table didn't
 * produce (another mod calling the filter for its own purposes).
 */
function screenFilterBand(y1: unknown, h: unknown): [number, number] | null {
    if (!resizerActive() || !lastLayout) return null;
    if (typeof ChatRoomMapViewIsActive === "function" && ChatRoomMapViewIsActive()) return null;
    if (!BC_SCREEN_FILTER_BANDS.some(([top, height]) => top === y1 && height === h)) return null;
    const top = Math.max(0, Math.floor(lastLayout.top));
    const bottom = Math.min(1000, Math.ceil(lastLayout.top + lastLayout.rows * lastLayout.rowHeight));
    return bottom > top ? [top, bottom - top] : null;
}

/** Whether Better Chat's resizer is the one in charge */
export function resizerActive(): boolean {
    return settings.resizer.enabled && !qocResizerInCharge();
}

/** Quality of Club 1.2 also has a chat text size; when it is scaling the chat, Better Chat's size stands down */
export function qocFontInCharge(): boolean {
    return !!document.body?.classList.contains("qoc-chat-font");
}

/** The chosen chat text size, as an index into CHAT_FONT_SIZES */
export function getChatFontSize(): number {
    const i = settings.fontSize;
    return typeof i === "number" && i >= 0 && i < CHAT_FONT_SIZES.length ? Math.round(i) : DEFAULT_CHAT_FONT_SIZE;
}

/**
 * Scales the chat log and the chat input by the chosen size. BC gives the log no font size of its own and sizes
 * every message style in em, so scaling the log scales all chat text in proportion. Nothing is applied at the
 * game's own size, so other mods' styles are left alone.
 */
export function applyChatFontSize(): void {
    const scale = CHAT_FONT_SIZES[getChatFontSize()].scale;
    document.documentElement.style.setProperty("--bcc-chat-font-scale", String(scale));
    document.body?.classList.toggle(FONT_CLASS, scale !== 1 && !qocFontInCharge());
    // The input box changes height with its font, so let BC re-measure the chat log
    const chatInput = document.getElementById("InputChat");
    if (chatInput && typeof ChatRoomInputResize === "function") {
        try {
            ChatRoomInputResize(chatInput as HTMLTextAreaElement);
        } catch (_) {}
    }
}

/** Sets the chat text size (an index into CHAT_FONT_SIZES) and applies it */
export function setChatFontSize(index: number, persist: boolean = true): void {
    settings.fontSize = CommonClamp(Math.round(index), 0, CHAT_FONT_SIZES.length - 1);
    if (persist) saveSettings();
    applyChatFontSize();
}

interface CharacterLayout {
    rows: number;
    perRow: number;
    space: number;
    zoom: number;
}

/** The layout used for the current frame, so the background can follow the rows */
let lastLayout: { rows: number; perRow: number; top: number; rowHeight: number; viewWidth: number } | null = null;

const MAX_CHARACTER_ROWS = 4;

/**
 * Picks the number of rows (1 to 4) that draws the characters largest.
 * Width limits the zoom to BC's own slot ratio (slot width / 400, or / 380 for one row);
 * height limits it to 1 / rows, since a character is 1000 tall before zoom.
 */
export function chooseCharacterLayout(count: number, viewWidth: number): CharacterLayout {
    if (count <= 1) return { rows: 1, perRow: 1, space: viewWidth / 2, zoom: 1 };
    let best: CharacterLayout | null = null;
    for (let rows = 1; rows <= Math.min(MAX_CHARACTER_ROWS, count); rows++) {
        const perRow = Math.ceil(count / rows);
        // Skip row counts that leave a row empty
        if (Math.ceil(count / perRow) !== rows) continue;
        const space = viewWidth / perRow;
        const zoom = Math.min(1, space / (rows === 1 ? 380 : 400), 1 / rows);
        if (!best || zoom > best.zoom + 0.001) best = { rows, perRow, space, zoom };
    }
    return best!;
}

/**
 * R134 sizes the chat panel itself, through ChatRoomMapViewSplitPosition and
 * ChatRoomMapViewSetSplitPosition, and no longer reads ChatRoomDivRect.
 * Older clients still position the chat from ChatRoomDivRect.
 */
function hasNativeSplit(): boolean {
    return typeof ChatRoomMapViewSetSplitPosition === "function" && typeof ChatRoomMapViewSplitPosition === "number";
}

function isInChatRoom(): boolean {
    return typeof CurrentScreen !== "undefined" && CurrentScreen === "ChatRoom";
}

/**
 * The resizer only manages the character view. The map view has its own split and drag bar in R134.
 */
function isCharacterViewActive(): boolean {
    if (!isInChatRoom()) return false;
    if (typeof ChatRoomIsViewActive === "function") {
        try {
            return ChatRoomIsViewActive("Character");
        } catch (_) {
            return true;
        }
    }
    return true;
}

/**
 * Returns the currently configured graphic view width in canvas units (1000 to 1600).
 */
export function getGraphicWidth(): number {
    if (!resizerActive()) return 1000;
    const pct = CommonClamp(settings.resizer.splitPercent, MIN_SPLIT_PERCENT, MAX_SPLIT_PERCENT);
    return Math.round((pct / 100) * MainCanvasWidth);
}

/**
 * Sets the split percentage and applies the new dimensions immediately.
 * Pass persist = false while dragging, so the account settings are not synced to the server on every mouse move.
 */
export function setSplitPercent(percent: number, persist: boolean = true): void {
    const clamped = CommonClamp(Math.round(percent), MIN_SPLIT_PERCENT, MAX_SPLIT_PERCENT);
    settings.resizer.splitPercent = clamped;
    if (persist) saveSettings();
    applyChatDimensions();
}

/**
 * Lets BC's own split clamp accept the widest graphic view we offer (R134 caps it at 1500).
 */
function ensureNativeSplitMax(width: number): void {
    if (typeof ChatRoomMapViewSplitPositionMax === "number" && ChatRoomMapViewSplitPositionMax < width) {
        ChatRoomMapViewSplitPositionMax = width;
    }
}

function updateActiveClass(): void {
    document.body?.classList.toggle(ACTIVE_CLASS, resizerActive() && isCharacterViewActive());
}

/**
 * Applies the configured split to the chat room.
 */
export function applyChatDimensions(): void {
    if (qocResizerInCharge()) {
        // Quality of Club is managing the split; only the text size is ours
        updateActiveClass();
        updateDividerPosition();
        applyChatFontSize();
        return;
    }
    const graphicWidth = getGraphicWidth();

    if (hasNativeSplit()) {
        if (isCharacterViewActive()) {
            ensureNativeSplitMax(graphicWidth);
            if (ChatRoomMapViewSplitPosition !== graphicWidth) {
                try {
                    ChatRoomMapViewSetSplitPosition(graphicWidth);
                } catch (e) {
                    console.warn("[Better Chat] Error running ChatRoomMapViewSetSplitPosition", e);
                }
            }
        }
    } else {
        // Pre-R134 clients
        if (typeof ChatRoomDivRect !== "undefined" && Array.isArray(ChatRoomDivRect)) {
            ChatRoomDivRect[0] = graphicWidth + 5;
            ChatRoomDivRect[1] = 2;
            ChatRoomDivRect[2] = MainCanvasWidth - graphicWidth - 12;
            ChatRoomDivRect[3] = 998;
        }
        if (isInChatRoom() && typeof ChatRoomResize === "function") {
            try {
                ChatRoomResize(false);
            } catch (e) {
                console.warn("[Better Chat] Error running ChatRoomResize", e);
            }
        }
    }

    updateActiveClass();
    updateDividerPosition();
    watchTopMenu();
    applyChatFontSize();
}

function setDividerHidden(): void {
    if (dividerElement && dividerElement.style.display !== "none") dividerElement.style.display = "none";
}

/**
 * Updates the physical DOM position of the draggable divider bar.
 */
function chatColumnVisible(chat: HTMLElement | null): boolean {
    return !!chat && !chat.hidden && ElementCheckVisibility(chat);
}

export function updateDividerPosition(): void {
    if (!dividerElement) return;

    const wrapper = document.getElementById("chat-room-wrapper");
    const chat = document.getElementById("chat-room-div");
    if (
        !isCharacterViewActive() ||
        !resizerActive() ||
        !settings.resizer.showDivider ||
        (typeof CurrentCharacter !== "undefined" && CurrentCharacter !== null) ||
        (wrapper !== null && wrapper.hidden) ||
        // The divider separates the characters from the chat, so it goes whenever the chat isn't on screen
        // (character dialogs, profiles and anything else drawn over the chat column)
        !chatColumnVisible(chat)
    ) {
        setDividerHidden();
        return;
    }

    const canvas = typeof MainCanvas !== "undefined" ? MainCanvas.canvas : document.getElementById("MainCanvas");
    if (!canvas) {
        setDividerHidden();
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const graphicWidth = getGraphicWidth();
    const scaleX = rect.width / MainCanvasWidth;
    const dividerX = rect.left + graphicWidth * scaleX;

    const left = `${dividerX - 5}px`;
    const top = `${rect.top}px`;
    const height = `${rect.height}px`;
    const style = dividerElement.style;
    if (style.display !== "flex") style.display = "flex";
    if (style.left !== left) style.left = left;
    if (style.top !== top) style.top = top;
    if (style.height !== height) style.height = height;
}

/**
 * Creates and mounts the interactive draggable divider element.
 */
function createDividerElement(): void {
    if (dividerElement && dividerElement.parentElement) return;

    dividerElement = document.createElement("div");
    dividerElement.id = "bcc-chat-divider";
    dividerElement.title = "Drag to resize Chat & Graphic view. Double-click to reset (50/50).";

    Object.assign(dividerElement.style, {
        position: "fixed",
        width: "10px",
        zIndex: "9999",
        cursor: "col-resize",
        display: "none",
        alignItems: "center",
        justifyContent: "center",
        userSelect: "none",
        touchAction: "none"
    });

    const innerLine = document.createElement("div");
    innerLine.id = "bcc-chat-divider-line";
    Object.assign(innerLine.style, {
        width: "3px",
        height: "100%",
        backgroundColor: "rgba(255, 255, 255, 0.25)",
        boxShadow: "0 0 3px rgba(0, 0, 0, 0.7)",
        transition: "background-color 0.15s ease, width 0.15s ease",
        borderRadius: "2px",
        pointerEvents: "none"
    });

    dividerElement.appendChild(innerLine);

    dividerElement.addEventListener("mouseenter", () => {
        if (!isDragging) {
            innerLine.style.backgroundColor = "rgba(100, 180, 255, 0.85)";
            innerLine.style.width = "4px";
        }
    });

    dividerElement.addEventListener("mouseleave", () => {
        if (!isDragging) {
            innerLine.style.backgroundColor = "rgba(255, 255, 255, 0.25)";
            innerLine.style.width = "3px";
        }
    });

    dividerElement.addEventListener("pointerdown", (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        isDragging = true;
        dividerElement?.setPointerCapture(e.pointerId);
        innerLine.style.backgroundColor = "rgba(100, 220, 255, 1)";
        innerLine.style.width = "5px";
    });

    dividerElement.addEventListener("pointermove", (e: PointerEvent) => {
        if (!isDragging) return;
        const canvas = typeof MainCanvas !== "undefined" ? MainCanvas.canvas : document.getElementById("MainCanvas");
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const canvasX = ((e.clientX - rect.left) / rect.width) * MainCanvasWidth;
        setSplitPercent((canvasX / MainCanvasWidth) * 100, false);
    });

    const endDrag = (e: PointerEvent) => {
        if (!isDragging) return;
        isDragging = false;
        try {
            dividerElement?.releasePointerCapture(e.pointerId);
        } catch (_) {}
        innerLine.style.backgroundColor = "rgba(255, 255, 255, 0.25)";
        innerLine.style.width = "3px";
        saveSettings();
    };

    dividerElement.addEventListener("pointerup", endDrag);
    dividerElement.addEventListener("pointercancel", endDrag);

    dividerElement.addEventListener("dblclick", (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setSplitPercent(DEFAULT_SPLIT_PERCENT);
    });

    document.body.appendChild(dividerElement);
}

let observedTopMenu: Element | null = null;
let lastTopMenuHeight = -1;
const topMenuObserver = typeof ResizeObserver === "function"
    ? new ResizeObserver((entries) => {
        const height = Math.round(entries[entries.length - 1].contentRect.height);
        if (height === lastTopMenuHeight) return;
        lastTopMenuHeight = height;
        // BC sizes the chat log from its siblings' heights, so re-measure when the menu gains or loses a row
        const chatInput = document.getElementById("InputChat");
        if (chatInput && typeof ChatRoomInputResize === "function") {
            try {
                ChatRoomInputResize(chatInput as HTMLTextAreaElement);
            } catch (_) {}
        }
    })
    : null;

/** Watches the chat room's top menu, which BC may recreate when a room loads */
function watchTopMenu(): void {
    const menu = document.getElementById("chat-room-top-menu");
    if (!topMenuObserver || !menu || menu === observedTopMenu) return;
    if (observedTopMenu) topMenuObserver.unobserve(observedTopMenu);
    observedTopMenu = menu;
    lastTopMenuHeight = -1;
    topMenuObserver.observe(menu);
}

/**
 * Initializes the Chat Resizer module, hooks, and responsive CSS styling.
 */
export function initResizer(): void {
    const native = hasNativeSplit();

    const styleEl = document.createElement("style");
    styleEl.id = "bcc-resizer-styles";
    // When the chat is narrow, let the top menu wrap onto a second row. BC makes the menu a fixed 2em,
    // so its height is freed (each button keeps BC's 2em) and BC re-measures the chat log when it changes,
    // instead of the extra row overflowing into a scrollbar.
    styleEl.innerHTML = `
        body.${ACTIVE_CLASS} #chat-room-top-menu {
            flex-wrap: wrap;
            height: auto;
            min-height: 2em;
            row-gap: var(--gap-size);
        }
        body.${ACTIVE_CLASS} .chat-room-top-menu-btn {
            height: 2em;
            min-width: 2.2em;
        }
        body.${ACTIVE_CLASS} #chat-room-buttons {
            gap: 2px !important;
            padding: 2px !important;
        }
        body.${FONT_CLASS} #TextAreaChatLog,
        body.${FONT_CLASS} #InputChat {
            font-size: calc(var(--bcc-chat-font-scale, 1) * 1em);
        }
    `;
    document.head.appendChild(styleEl);

    createDividerElement();

    // Make BC reapply our split whenever it resizes the chat room
    hook("ChatRoomResize", HookPriority.ADD_BEHAVIOR, (args, next) => {
        if (resizerActive()) {
            const w = getGraphicWidth();
            if (native) {
                if (isCharacterViewActive()) {
                    ensureNativeSplitMax(w);
                    ChatRoomMapViewSplitPosition = w;
                }
            } else if (typeof ChatRoomDivRect !== "undefined" && Array.isArray(ChatRoomDivRect)) {
                ChatRoomDivRect[0] = w + 5;
                ChatRoomDivRect[1] = 2;
                ChatRoomDivRect[2] = MainCanvasWidth - w - 12;
                ChatRoomDivRect[3] = 998;
            }
        }
        const result = next(args);
        updateActiveClass();
        updateDividerPosition();
        return result;
    });

    if (native) {
        // Leaving the map view resets BC's split to 1000, so reapply ours when switching views
        if (typeof ChatRoomActivateView === "function") {
            hook("ChatRoomActivateView", HookPriority.ADD_BEHAVIOR, (args, next) => {
                const result = next(args);
                applyChatDimensions();
                return result;
            });
        }
    } else {
        // Pre-R134: BC only forwarded clicks in the left 1000 px to the view
        hook("ChatRoomClick", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
            const event = args[0];
            if (!resizerActive()) return next(args);
            if (
                Player.ArousalSettings != null &&
                Player.ArousalSettings.OrgasmTimer != null &&
                typeof Player.ArousalSettings.OrgasmTimer === "number" &&
                !isNaN(Player.ArousalSettings.OrgasmTimer) &&
                Player.ArousalSettings.OrgasmTimer > 0
            ) {
                return next(args);
            }

            const graphicWidth = getGraphicWidth();
            if (MouseIn(0, 0, graphicWidth, MainCanvasHeight)) {
                if (typeof ChatRoomActiveView !== "undefined" && ChatRoomActiveView && ChatRoomActiveView.Click) {
                    return ChatRoomActiveView.Click(event);
                }
            }
        });
    }

    /**
     * BEST-FIT CHARACTER LAYOUT:
     * Lays characters out across the wider graphic view in 1 to 4 rows, choosing the row count that
     * draws them largest. A busy room gets BC's familiar rows of five; a quiet one gets a single, larger row.
     * BC's own layout is fixed to the left 1000 px (ChatRoomCharacterViewWidth).
     */
    hook("ChatRoomCharacterViewLoopCharacters", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        if (!resizerActive()) return next(args);

        const callback = args[0] as (charIdx: number, charX: number, charY: number, space: number, zoom: number) => boolean | void;
        const charCount = typeof ChatRoomCharacterDrawlist !== "undefined" ? ChatRoomCharacterDrawlist.length : 0;
        if (charCount === 0) return;

        const viewWidth = getGraphicWidth();
        const viewHeight = typeof ChatRoomCharacterViewHeight !== "undefined" ? ChatRoomCharacterViewHeight : 1000;
        const target = chooseCharacterLayout(charCount, viewWidth);

        // Smooth zoom interpolation, as BC does it
        let weight = typeof ChatRoomCharacterViewSlideWeight !== "undefined" ? ChatRoomCharacterViewSlideWeight : 9;
        const frametimeAdjustment = typeof TimerRunInterval !== "undefined" ? TimerRunInterval / (1000 / 30) : 1;

        if (ChatRoomCharacterViewInitialize || !(Player.GraphicsSettings && Player.GraphicsSettings.SmoothZoom)) {
            ChatRoomCharacterViewInitialize = false;
            weight = 0;
        }

        const zoomFrameStep = (current: number) => (current * weight + target.zoom) / (weight + 1);

        let zoom = typeof ChatRoomCharacterViewZoom !== "undefined" ? ChatRoomCharacterViewZoom : target.zoom;
        for (let i = 0; i < frametimeAdjustment; i++) {
            const nextZoom = zoomFrameStep(zoom);
            if (weight === 0) {
                zoom = nextZoom;
                break;
            }
            const remainder = frametimeAdjustment - i;
            if (remainder >= 1) {
                zoom = nextZoom;
            } else {
                zoom += (nextZoom - zoom) * remainder;
            }
        }

        ChatRoomCharacterViewZoom = zoom;

        // Rows are stacked and centred vertically; a character is 500 x 1000 before zoom
        const rowHeight = viewHeight * zoom;
        const top = Math.max(0, (viewHeight - target.rows * rowHeight) / 2);
        const slotOffset = (target.space - 500 * zoom) / 2;
        lastLayout = { rows: target.rows, perRow: target.perRow, top, rowHeight, viewWidth };

        for (let C = 0; C < charCount; C++) {
            const row = Math.floor(C / target.perRow);
            const col = C % target.perRow;
            // Centre a last row that has fewer characters than the others
            const inRow = Math.min(target.perRow, charCount - row * target.perRow);
            const rowStart = (viewWidth - inRow * target.space) / 2;
            const CharX = rowStart + slotOffset + col * target.space;
            const CharY = top + row * rowHeight;

            if (callback(C, CharX, CharY, target.space, zoom)) break;
        }
    });

    /**
     * ROOM BACKGROUND:
     * One full-height background for a single row; for several rows, one strip per row as BC draws it.
     */
    hook("ChatRoomCharacterViewDraw", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        if (!resizerActive()) return next(args);

        const backgroundURL = DrawGetBackgroundURL(false);
        const viewHeight = typeof ChatRoomCharacterViewHeight !== "undefined" ? ChatRoomCharacterViewHeight : 1000;
        const opts = {
            inverted: Player.GraphicsSettings?.InvertRoom && Player.IsInverted(),
            blur: typeof Player.GetBlurLevel === "function" ? Player.GetBlurLevel() : 0,
            darken: typeof DrawGetDarkFactor === "function" ? DrawGetDarkFactor() : 0,
            tints: typeof Player.GetTints === "function" ? Player.GetTints() : [],
            sizeMode: ChatRoomData?.Custom?.SizeMode as any,
        };

        ChatRoomCharacterViewLoopCharacters((charIdx, charX, charY, _space, roomZoom) => {
            // The layout for this frame is known once the loop has started
            if (backgroundURL && lastLayout && charIdx % lastLayout.perRow === 0) {
                const bgRect = lastLayout.rows === 1
                    ? RectMakeRect(0, 0, lastLayout.viewWidth, viewHeight)
                    : RectMakeRect(0, lastLayout.top + (charIdx / lastLayout.perRow) * lastLayout.rowHeight, lastLayout.viewWidth, lastLayout.rowHeight);
                DrawRoomBackground(backgroundURL, bgRect, opts);
            }

            if (ChatRoomCharacterDrawlist && ChatRoomCharacterDrawlist[charIdx]) {
                drawRoomCharacter(ChatRoomCharacterDrawlist[charIdx], charX, charY, roomZoom);
            }
        });
    });

    /**
     * AROUSAL AND VIBRATOR SCREEN FILTERS:
     * BC sizes its arousal haze and vibrator effect from a fixed table of character counts that matches
     * its own layout (with 5 people, only the middle half of the view). The resizer draws people larger,
     * so the filters are moved to cover the rows that are actually drawn.
     */
    for (const filter of ["ChatRoomDrawArousalScreenFilter", "ChatRoomVibrationScreenFilter"]) {
        hook(filter, HookPriority.ADD_BEHAVIOR, (args, next) => {
            const band = screenFilterBand(args[0], args[1]);
            if (!band) return next(args);
            const moved = [...args];
            moved[0] = band[0];
            moved[1] = band[1];
            return next(moved);
        });
    }

    // ChatRoomLoad is async in R134: apply once the room's elements exist
    hook("ChatRoomLoad", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const result = next(args) as unknown;
        if (result && typeof (result as Promise<unknown>).then === "function") {
            (result as Promise<unknown>).then(() => applyChatDimensions()).catch(() => {});
        } else {
            applyChatDimensions();
        }
        return result as any;
    });

    // Keep the divider in place, and hidden over dialogs, other views and other screens
    hook("ChatRoomRun", HookPriority.OBSERVE, (args, next) => {
        const result = next(args);
        updateDividerPosition();
        return result;
    });

    window.addEventListener("resize", () => {
        updateDividerPosition();
    });

    setInterval(() => {
        // Quality of Club may start or stop scaling the chat text after we load
        const wantFont = CHAT_FONT_SIZES[getChatFontSize()].scale !== 1 && !qocFontInCharge();
        if (document.body && document.body.classList.contains(FONT_CLASS) !== wantFont) applyChatFontSize();
        if (!isInChatRoom()) {
            setDividerHidden();
            document.body?.classList.remove(ACTIVE_CLASS);
        }
    }, 500);

    // Dialogs over the chat room don't always go through ChatRoomRun, so check the divider on a timer as well
    setInterval(() => {
        if (dividerElement && dividerElement.style.display !== "none") updateDividerPosition();
    }, 100);

    applyChatDimensions();
}
