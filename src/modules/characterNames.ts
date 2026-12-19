/**
 * Scales the names drawn under people in the room (the character view; the map view has its own name tags),
 * and can make them easier to read with an outline and lighter versions of very dark colours.
 *
 * R135 draws the name in DrawCharacterName, which takes a font size of its own, so only the arguments change:
 * the game still picks the name, its colour and whether to show it at all.
 */
import { settings, saveSettings, NAME_SIZES, DEFAULT_NAME_SIZE } from "../settings";
import { hook, HookPriority } from "../sdk";

/** The game's name size before zoom */
const NAME_FONT_PX = 30;
/** The largest a name gets on the game's 2000 x 1000 canvas, so it stays sensible in quiet rooms where people are drawn full size */
const MAX_FONT_PX = 60;
/** The narrowest slot the game gives anyone, before zoom; used when we don't know the real one */
const NARROWEST_SLOT = 400;
/** Space to leave between neighbours' names */
const NAME_GAP = 10;
/** Width of the slot the person being drawn has, while the room is being drawn */
let slotWidth: number | null = null;

/** Whether this game version lets the name size be changed (R135 and later) */
export function nameSizeSupported(): boolean {
    return typeof (globalThis as { DrawCharacterName?: unknown }).DrawCharacterName === "function";
}

/** The chosen name size, as an index into NAME_SIZES */
export function getNameSize(): number {
    const i = settings.nameSize;
    return typeof i === "number" && i >= 0 && i < NAME_SIZES.length ? Math.round(i) : DEFAULT_NAME_SIZE;
}

/** Sets the name size (an index into NAME_SIZES). The room is redrawn every frame, so there's nothing else to apply. */
export function setNameSize(index: number, persist: boolean = true): void {
    settings.nameSize = CommonClamp(Math.round(index), 0, NAME_SIZES.length - 1);
    if (persist) saveSettings();
}

/** Name widths per pixel of font size, kept because measuring text every frame is slow */
const widths = new Map<string, number>();
function widthPerPixel(name: string, canvas: CanvasRenderingContext2D): number {
    const font = CommonGetFont(100);
    const key = `${font}|${name}`;
    let width = widths.get(key);
    if (width === undefined) {
        const before = canvas.font;
        canvas.font = font;
        width = canvas.measureText(name).width / 100;
        canvas.font = before;
        if (widths.size > 500) widths.clear();
        widths.set(key, width);
    }
    return width;
}

/** Contrast a name needs against its dark outline (7 is the stricter WCAG level for small text) */
const MIN_CONTRAST = 7;

/** Relative luminance, 0 (black) to 1 (white), from red, green and blue between 0 and 1 (WCAG's formula) */
function luminance(rgb: number[]): number {
    const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const readable = new Map<string, string>();
/** The colour itself if it stands out from black, otherwise the same hue made just light enough to */
export function readableColor(color: string): string {
    const known = readable.get(color);
    if (known !== undefined) return known;
    let result = color;
    const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color)?.[1];
    if (hex) {
        const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
        const rgb = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
        const enough = (c: number[]) => (luminance(c) + 0.05) / 0.05 >= MIN_CONTRAST;
        if (!enough(rgb)) {
            // Raise the lightness (HSL) and keep the hue and saturation
            const max = Math.max(...rgb), min = Math.min(...rgb), d = max - min;
            const l = (max + min) / 2;
            const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
            const at = (light: number) => {
                const chroma = s * (1 - Math.abs(2 * light - 1));
                return rgb.map((v) => light + (d === 0 ? 0 : ((v - min) / d - 0.5) * chroma));
            };
            let light = l;
            while (light < 1 && !enough(at(light))) light += 0.01;
            result = "#" + at(Math.min(light, 1)).map((v) => Math.round(CommonClamp(v, 0, 1) * 255).toString(16).padStart(2, "0")).join("");
        }
    }
    if (readable.size > 500) readable.clear();
    readable.set(color, result);
    return result;
}

export function setNameReadable(on: boolean): void {
    settings.nameReadable = on;
    saveSettings();
}

/** True while the game is drawing a name we should make readable */
let outlining = false;

function inCharacterView(): boolean {
    return CurrentScreen === "ChatRoom" && !CurrentCharacter
        && !(typeof ChatRoomMapViewIsActive === "function" && ChatRoomMapViewIsActive());
}

export function initCharacterNames(): void {
    if (!nameSizeSupported()) return;

    // The room's layout (the game's, ours or another mod's) tells its callback how much room each person has
    hook("ChatRoomCharacterViewLoopCharacters", HookPriority.OVERRIDE_BEHAVIOR + 10, (args, next) => {
        const [callback, ...rest] = args as [(index: number, x: number, y: number, space: number, zoom: number) => boolean | void, ...unknown[]];
        try {
            return next([(index: number, x: number, y: number, space: number, zoom: number) => {
                slotWidth = space;
                return callback(index, x, y, space, zoom);
            }, ...rest]);
        } finally {
            slotWidth = null;
        }
    });

    hook("DrawCharacterName", HookPriority.OBSERVE, (args, next) => {
        if (!settings.nameReadable || CurrentScreen !== "ChatRoom") return next(args);
        outlining = true;
        try {
            return next(args);
        } finally {
            outlining = false;
        }
    });

    // The name itself is drawn with DrawText, once the game has set the font, position and colour
    hook("DrawText", HookPriority.MODIFY_BEHAVIOR, (args, next) => {
        if (!outlining) return next(args);
        const [text, x, y, color, backColor, canvas = MainCanvas] = args as [string, number, number, string, string?, CanvasRenderingContext2D?];
        if (!text) return next(args);
        const px = parseFloat(/([\d.]+)px/.exec(canvas.font)?.[1] ?? "") || NAME_FONT_PX;
        const { lineWidth, lineJoin, strokeStyle } = canvas;
        canvas.lineWidth = Math.max(3, px * 0.22);
        canvas.lineJoin = "round";
        canvas.strokeStyle = "rgba(0, 0, 0, 0.85)";
        canvas.strokeText(text, x, y);
        canvas.lineWidth = lineWidth;
        canvas.lineJoin = lineJoin;
        canvas.strokeStyle = strokeStyle;
        return next([text, x, y, readableColor(color), backColor, canvas]);
    });

    hook("DrawCharacterName", HookPriority.MODIFY_BEHAVIOR, (args, next) => {
        let scale = NAME_SIZES[getNameSize()].scale;
        if (scale === 1 || !inCharacterView()) return next(args);

        const [C, X, Y, zoom, options] = args as [Character, number, number, number, { canvas?: CanvasRenderingContext2D; fontSizeZoom?: number }?];
        if (scale > 1) {
            const normal = NAME_FONT_PX * zoom;
            // A long name stops growing where it would run into the next person
            const perPixel = widthPerPixel(CharacterNickname(C), options?.canvas ?? MainCanvas);
            const room = (slotWidth ?? NARROWEST_SLOT * zoom) - NAME_GAP;
            const fits = perPixel > 0 ? room / (normal * perPixel) : scale;
            scale = Math.max(1, Math.min(scale, fits, MAX_FONT_PX / normal));
        }
        // The name is centred on its line: raise a larger one so it grows upwards, not into the row below
        const raise = scale > 1 ? ((scale - 1) * NAME_FONT_PX * zoom) / 2 : 0;
        return next([C, X, Y - raise, zoom, { ...options, fontSizeZoom: (options?.fontSizeZoom ?? zoom) * scale }]);
    });
}
