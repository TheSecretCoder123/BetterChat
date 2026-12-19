/**
 * Better Chat keeps its settings in this browser only (localStorage). They are display preferences,
 * so a phone and a laptop can sensibly differ, and nothing is sent to the server.
 */

export const DEFAULT_SPLIT_PERCENT = 50;
export const MIN_SPLIT_PERCENT = 50;
export const MAX_SPLIT_PERCENT = 80;

/**
 * Chat text sizes, as multiples of the size the game itself uses (its own Small/Medium/Large preference).
 * "Large" leaves the game's size unchanged.
 */
export const CHAT_FONT_SIZES: { label: string; scale: number }[] = [
    { label: "Very Small", scale: 0.6 },
    { label: "Small", scale: 0.72 },
    { label: "Medium", scale: 0.85 },
    { label: "Large (game default)", scale: 1 },
    { label: "Very Large", scale: 1.2 },
];
export const DEFAULT_CHAT_FONT_SIZE = 3;

/** Sizes for the names under people in the room, as multiples of the game's own size */
export const NAME_SIZES: { label: string; scale: number }[] = [
    { label: "Small", scale: 0.8 },
    { label: "Normal (game default)", scale: 1 },
    { label: "Large", scale: 1.25 },
    { label: "Very Large", scale: 1.5 },
    { label: "Huge", scale: 2 },
];
export const DEFAULT_NAME_SIZE = 1;

export const DEFAULT_DOCK_PERCENT = 35;
export const MIN_DOCK_PERCENT = 15;
export const MAX_DOCK_PERCENT = 70;

export interface BetterChatSettings {
    resizer: {
        enabled: boolean;
        /** Graphic view width, as a percentage of the screen (50 to 80) */
        splitPercent: number;
        showDivider: boolean;
    };
    /** Index into CHAT_FONT_SIZES */
    fontSize: number;
    /** Index into NAME_SIZES */
    nameSize: number;
    /** Outline the names under people and lighten the ones too dark to read */
    nameReadable: boolean;
    whispers: {
        enabled: boolean;
        /** Whisper panel height, as a percentage of the chat column */
        dockPercent: number;
        collapsed: boolean;
    };
    roomMessages: {
        /** Add the member number to "entered", "left" and "disconnected" lines */
        memberNumbers: boolean;
    };
}

const STORAGE_KEY = "BetterChat.Settings";
const QOC_PREFS_KEY = "QOC_CLIENT_PREFERENCES";

function defaults(): BetterChatSettings {
    return {
        resizer: { enabled: true, splitPercent: DEFAULT_SPLIT_PERCENT, showDivider: true },
        fontSize: DEFAULT_CHAT_FONT_SIZE,
        nameSize: DEFAULT_NAME_SIZE,
        nameReadable: false,
        whispers: { enabled: true, dockPercent: DEFAULT_DOCK_PERCENT, collapsed: false },
        roomMessages: { memberNumbers: true },
    };
}

/** A saved number, rounded and kept in range with the game's CommonClamp, or the default if it isn't a number */
function savedNumber(n: unknown, min: number, max: number, fallback: number): number {
    return typeof n === "number" && Number.isFinite(n) ? CommonClamp(Math.round(n), min, max) : fallback;
}

function sanitise(raw: any): BetterChatSettings {
    const d = defaults();
    return {
        resizer: {
            enabled: typeof raw?.resizer?.enabled === "boolean" ? raw.resizer.enabled : d.resizer.enabled,
            splitPercent: savedNumber(raw?.resizer?.splitPercent, MIN_SPLIT_PERCENT, MAX_SPLIT_PERCENT, d.resizer.splitPercent),
            showDivider: typeof raw?.resizer?.showDivider === "boolean" ? raw.resizer.showDivider : d.resizer.showDivider,
        },
        fontSize: savedNumber(raw?.fontSize, 0, CHAT_FONT_SIZES.length - 1, d.fontSize),
        nameSize: savedNumber(raw?.nameSize, 0, NAME_SIZES.length - 1, d.nameSize),
        nameReadable: typeof raw?.nameReadable === "boolean" ? raw.nameReadable : d.nameReadable,
        whispers: {
            enabled: typeof raw?.whispers?.enabled === "boolean" ? raw.whispers.enabled : d.whispers.enabled,
            dockPercent: savedNumber(raw?.whispers?.dockPercent, MIN_DOCK_PERCENT, MAX_DOCK_PERCENT, d.whispers.dockPercent),
            collapsed: typeof raw?.whispers?.collapsed === "boolean" ? raw.whispers.collapsed : d.whispers.collapsed,
        },
        roomMessages: {
            memberNumbers: typeof raw?.roomMessages?.memberNumbers === "boolean" ? raw.roomMessages.memberNumbers : d.roomMessages.memberNumbers,
        },
    };
}

/** On first run, carry over the split and text size from Quality of Club's chat resizer, if it was used here */
function fromQoC(): Partial<BetterChatSettings> | null {
    try {
        const raw = localStorage.getItem(QOC_PREFS_KEY);
        const r = raw ? JSON.parse(raw)?.chatResizer : null;
        if (!r || typeof r !== "object") return null;
        return {
            resizer: {
                enabled: true,
                splitPercent: r.splitPercent ?? DEFAULT_SPLIT_PERCENT,
                showDivider: r.showDivider ?? true,
            },
            fontSize: r.fontSize ?? DEFAULT_CHAT_FONT_SIZE,
        };
    } catch {
        return null;
    }
}

function load(): BetterChatSettings {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return sanitise(JSON.parse(raw));
    } catch {}
    const migrated = fromQoC();
    return sanitise(migrated ? { ...defaults(), ...migrated } : defaults());
}

/** Filled in by loadSettings() when the mod starts, after the game's own scripts are in place */
export const settings = defaults();

export function loadSettings(): void {
    Object.assign(settings, load());
}

export function saveSettings(): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
        console.warn("[Better Chat] Could not save settings", e);
    }
}

/** Quality of Club's own chat resizer, if that mod is loaded with its resizer switched on */
export function qocResizerEnabled(): boolean {
    try {
        const raw = localStorage.getItem(QOC_PREFS_KEY);
        return !!(raw && JSON.parse(raw)?.chatResizer?.enabled);
    } catch {
        return false;
    }
}
