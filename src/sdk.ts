import type { ModSDKGlobalAPI, ModSDKModAPI } from "bondage-club-mod-sdk";

declare const BETTER_CHAT_VERSION: string;

export const VERSION: string = BETTER_CHAT_VERSION;
export const MOD_NAME = "BetterChat";
export const MOD_FULL_NAME = "Better Chat";
export const REPOSITORY = "https://github.com/TheSecretCoder123/BetterChat";

let modApi: ModSDKModAPI | null = null;

/** The mod SDK the game itself loads (Scripts/lib/bcmodsdk.min.js), shared by every mod. */
function sdk(): ModSDKGlobalAPI {
    const global = (globalThis as { bcModSdk?: ModSDKGlobalAPI }).bcModSdk;
    if (!global) throw new Error(`[${MOD_FULL_NAME}] the game's mod SDK (bcModSdk) isn't loaded`);
    return global;
}

/** Registers with the mod SDK on first use, so a second copy of the bundle never registers at all */
function api(): ModSDKModAPI {
    modApi ??= sdk().registerMod({
        name: MOD_NAME,
        fullName: MOD_FULL_NAME,
        version: VERSION,
        repository: REPOSITORY,
    });
    return modApi;
}

/** The mod SDK's usual priority levels */
export const HookPriority = {
    OBSERVE: 0,
    ADD_BEHAVIOR: 1,
    MODIFY_BEHAVIOR: 5,
    OVERRIDE_BEHAVIOR: 10,
} as const;

type AnyHook = (args: any[], next: (args: any[]) => any) => any;

/**
 * Hooks a game function by name. A function this game version doesn't have is skipped with a warning,
 * so one missing function can't stop the rest of the mod loading.
 */
export function hook(name: string, priority: number, fn: AnyHook): void {
    if (typeof (globalThis as any)[name] !== "function") {
        console.warn(`[${MOD_FULL_NAME}] ${name} not found in this game version; skipping that hook`);
        return;
    }
    (api().hookFunction as any)(name, priority, fn);
}

/** True when another mod with this SDK name is loaded (e.g. "QoC") */
export function isModLoaded(name: string): boolean {
    try {
        return sdk().getModsInfo().some((m) => m.name === name);
    } catch {
        return false;
    }
}

export function log(...args: unknown[]): void {
    console.log(`%c[${MOD_FULL_NAME}]`, "color: #4fa3e0; font-weight: bold", ...args);
}
