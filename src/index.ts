import { MOD_FULL_NAME, VERSION, log } from "./sdk";
import { loadSettings } from "./settings";
import { initResizer, applyChatDimensions } from "./modules/resizer";
import { initWhisperDock } from "./modules/whisperDock";
import { initMemberNumbers } from "./modules/memberNumbers";
import { initCharacterNames } from "./modules/characterNames";
import { registerSettingsScreen } from "./ui/settingsScreen";

declare global {
    interface Window {
        BetterChatLoaded?: boolean;
    }
}

function start(): void {
    try {
        loadSettings();
        initResizer();
        initWhisperDock();
        initMemberNumbers();
        initCharacterNames();
        registerSettingsScreen();
        if (typeof CurrentScreen !== "undefined" && CurrentScreen === "ChatRoom") applyChatDimensions();
        log(`v${VERSION} loaded`);
    } catch (e) {
        console.error(`[${MOD_FULL_NAME}] Failed to start`, e);
    }
}

if (window.BetterChatLoaded) {
    console.warn(`[${MOD_FULL_NAME}] Already loaded; ignoring the second copy`);
} else {
    window.BetterChatLoaded = true;
    // Wait until the game's scripts are in place (the loader can run very early on a slow connection)
    const ready = () => typeof ChatRoomAppendChat === "function" && typeof PreferenceRegisterExtensionSetting === "function";
    if (ready()) {
        start();
    } else {
        const timer = setInterval(() => {
            if (ready()) {
                clearInterval(timer);
                start();
            }
        }, 250);
    }
}
