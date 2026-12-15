"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/.pnpm/bondage-club-mod-sdk@1.2.0/node_modules/bondage-club-mod-sdk/dist/bcmodsdk.js
  var require_bcmodsdk = __commonJS({
    "node_modules/.pnpm/bondage-club-mod-sdk@1.2.0/node_modules/bondage-club-mod-sdk/dist/bcmodsdk.js"(exports) {
      "use strict";
      var bcModSdk2 = (function() {
        "use strict";
        const o = "1.2.0";
        function e(o2) {
          alert("Mod ERROR:\n" + o2);
          const e2 = new Error(o2);
          throw console.error(e2), e2;
        }
        const t = new TextEncoder();
        function n(o2) {
          return !!o2 && "object" == typeof o2 && !Array.isArray(o2);
        }
        function r(o2) {
          const e2 = /* @__PURE__ */ new Set();
          return o2.filter(((o3) => !e2.has(o3) && e2.add(o3)));
        }
        const i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
        function c(o2) {
          a.has(o2) || (a.add(o2), console.warn(o2));
        }
        function s(o2) {
          const e2 = [], t2 = /* @__PURE__ */ new Map(), n2 = /* @__PURE__ */ new Set();
          for (const r3 of f.values()) {
            const i3 = r3.patching.get(o2.name);
            if (i3) {
              e2.push(...i3.hooks);
              for (const [e3, a2] of i3.patches.entries()) t2.has(e3) && t2.get(e3) !== a2 && c(`ModSDK: Mod '${r3.name}' is patching function ${o2.name} with same pattern that is already applied by different mod, but with different pattern:
Pattern:
${e3}
Patch1:
${t2.get(e3) || ""}
Patch2:
${a2}`), t2.set(e3, a2), n2.add(r3.name);
            }
          }
          e2.sort(((o3, e3) => e3.priority - o3.priority));
          const r2 = (function(o3, e3) {
            if (0 === e3.size) return o3;
            let t3 = o3.toString().replaceAll("\r\n", "\n");
            for (const [n3, r3] of e3.entries()) t3.includes(n3) || c(`ModSDK: Patching ${o3.name}: Patch ${n3} not applied`), t3 = t3.replaceAll(n3, r3);
            return (0, eval)(`(${t3})`);
          })(o2.original, t2);
          let i2 = function(e3) {
            var t3, i3;
            const a2 = null === (i3 = (t3 = m.errorReporterHooks).hookChainExit) || void 0 === i3 ? void 0 : i3.call(t3, o2.name, n2), c2 = r2.apply(this, e3);
            return null == a2 || a2(), c2;
          };
          for (let t3 = e2.length - 1; t3 >= 0; t3--) {
            const n3 = e2[t3], r3 = i2;
            i2 = function(e3) {
              var t4, i3;
              const a2 = null === (i3 = (t4 = m.errorReporterHooks).hookEnter) || void 0 === i3 ? void 0 : i3.call(t4, o2.name, n3.mod), c2 = n3.hook.apply(this, [e3, (o3) => {
                if (1 !== arguments.length || !Array.isArray(e3)) throw new Error(`Mod ${n3.mod} failed to call next hook: Expected args to be array, got ${typeof o3}`);
                return r3.call(this, o3);
              }]);
              return null == a2 || a2(), c2;
            };
          }
          return { hooks: e2, patches: t2, patchesSources: n2, enter: i2, final: r2 };
        }
        function l(o2, e2 = false) {
          let r2 = i.get(o2);
          if (r2) e2 && (r2.precomputed = s(r2));
          else {
            let e3 = window;
            const a2 = o2.split(".");
            for (let t2 = 0; t2 < a2.length - 1; t2++) if (e3 = e3[a2[t2]], !n(e3)) throw new Error(`ModSDK: Function ${o2} to be patched not found; ${a2.slice(0, t2 + 1).join(".")} is not object`);
            const c2 = e3[a2[a2.length - 1]];
            if ("function" != typeof c2) throw new Error(`ModSDK: Function ${o2} to be patched not found`);
            const l2 = (function(o3) {
              let e4 = -1;
              for (const n2 of t.encode(o3)) {
                let o4 = 255 & (e4 ^ n2);
                for (let e5 = 0; e5 < 8; e5++) o4 = 1 & o4 ? -306674912 ^ o4 >>> 1 : o4 >>> 1;
                e4 = e4 >>> 8 ^ o4;
              }
              return ((-1 ^ e4) >>> 0).toString(16).padStart(8, "0").toUpperCase();
            })(c2.toString().replaceAll("\r\n", "\n")), d2 = { name: o2, original: c2, originalHash: l2 };
            r2 = Object.assign(Object.assign({}, d2), { precomputed: s(d2), router: () => {
            }, context: e3, contextProperty: a2[a2.length - 1] }), r2.router = /* @__PURE__ */ (function(o3) {
              return function(...e4) {
                return o3.precomputed.enter.apply(this, [e4]);
              };
            })(r2), i.set(o2, r2), e3[r2.contextProperty] = r2.router;
          }
          return r2;
        }
        function d() {
          for (const o2 of i.values()) o2.precomputed = s(o2);
        }
        function p() {
          const o2 = /* @__PURE__ */ new Map();
          for (const [e2, t2] of i) o2.set(e2, { name: e2, original: t2.original, originalHash: t2.originalHash, sdkEntrypoint: t2.router, currentEntrypoint: t2.context[t2.contextProperty], hookedByMods: r(t2.precomputed.hooks.map(((o3) => o3.mod))), patchedByMods: Array.from(t2.precomputed.patchesSources) });
          return o2;
        }
        const f = /* @__PURE__ */ new Map();
        function u(o2) {
          f.get(o2.name) !== o2 && e(`Failed to unload mod '${o2.name}': Not registered`), f.delete(o2.name), o2.loaded = false, d();
        }
        function g(o2, t2) {
          o2 && "object" == typeof o2 || e("Failed to register mod: Expected info object, got " + typeof o2), "string" == typeof o2.name && o2.name || e("Failed to register mod: Expected name to be non-empty string, got " + typeof o2.name);
          let r2 = `'${o2.name}'`;
          "string" == typeof o2.fullName && o2.fullName || e(`Failed to register mod ${r2}: Expected fullName to be non-empty string, got ${typeof o2.fullName}`), r2 = `'${o2.fullName} (${o2.name})'`, "string" != typeof o2.version && e(`Failed to register mod ${r2}: Expected version to be string, got ${typeof o2.version}`), o2.repository || (o2.repository = void 0), void 0 !== o2.repository && "string" != typeof o2.repository && e(`Failed to register mod ${r2}: Expected repository to be undefined or string, got ${typeof o2.version}`), null == t2 && (t2 = {}), t2 && "object" == typeof t2 || e(`Failed to register mod ${r2}: Expected options to be undefined or object, got ${typeof t2}`);
          const i2 = true === t2.allowReplace, a2 = f.get(o2.name);
          a2 && (a2.allowReplace && i2 || e(`Refusing to load mod ${r2}: it is already loaded and doesn't allow being replaced.
Was the mod loaded multiple times?`), u(a2));
          const c2 = (o3) => {
            let e2 = g2.patching.get(o3.name);
            return e2 || (e2 = { hooks: [], patches: /* @__PURE__ */ new Map() }, g2.patching.set(o3.name, e2)), e2;
          }, s2 = (o3, t3) => (...n2) => {
            var i3, a3;
            const c3 = null === (a3 = (i3 = m.errorReporterHooks).apiEndpointEnter) || void 0 === a3 ? void 0 : a3.call(i3, o3, g2.name);
            g2.loaded || e(`Mod ${r2} attempted to call SDK function after being unloaded`);
            const s3 = t3(...n2);
            return null == c3 || c3(), s3;
          }, p2 = { unload: s2("unload", (() => u(g2))), hookFunction: s2("hookFunction", ((o3, t3, n2) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to patch a function: Expected function name string, got ${typeof o3}`);
            const i3 = l(o3), a3 = c2(i3);
            "number" != typeof t3 && e(`Mod ${r2} failed to hook function '${o3}': Expected priority number, got ${typeof t3}`), "function" != typeof n2 && e(`Mod ${r2} failed to hook function '${o3}': Expected hook function, got ${typeof n2}`);
            const s3 = { mod: g2.name, priority: t3, hook: n2 };
            return a3.hooks.push(s3), d(), () => {
              const o4 = a3.hooks.indexOf(s3);
              o4 >= 0 && (a3.hooks.splice(o4, 1), d());
            };
          })), patchFunction: s2("patchFunction", ((o3, t3) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to patch a function: Expected function name string, got ${typeof o3}`);
            const i3 = l(o3), a3 = c2(i3);
            n(t3) || e(`Mod ${r2} failed to patch function '${o3}': Expected patches object, got ${typeof t3}`);
            for (const [n2, i4] of Object.entries(t3)) "string" == typeof i4 ? a3.patches.set(n2, i4) : null === i4 ? a3.patches.delete(n2) : e(`Mod ${r2} failed to patch function '${o3}': Invalid format of patch '${n2}'`);
            d();
          })), removePatches: s2("removePatches", ((o3) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to patch a function: Expected function name string, got ${typeof o3}`);
            const t3 = l(o3);
            c2(t3).patches.clear(), d();
          })), callOriginal: s2("callOriginal", ((o3, t3, n2) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to call a function: Expected function name string, got ${typeof o3}`);
            const i3 = l(o3);
            return Array.isArray(t3) || e(`Mod ${r2} failed to call a function: Expected args array, got ${typeof t3}`), i3.original.apply(null != n2 ? n2 : globalThis, t3);
          })), getOriginalHash: s2("getOriginalHash", ((o3) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to get hash: Expected function name string, got ${typeof o3}`);
            return l(o3).originalHash;
          })) }, g2 = { name: o2.name, fullName: o2.fullName, version: o2.version, repository: o2.repository, allowReplace: i2, api: p2, loaded: true, patching: /* @__PURE__ */ new Map() };
          return f.set(o2.name, g2), Object.freeze(p2);
        }
        function h() {
          const o2 = [];
          for (const e2 of f.values()) o2.push({ name: e2.name, fullName: e2.fullName, version: e2.version, repository: e2.repository });
          return o2;
        }
        let m;
        const y = void 0 === window.bcModSdk ? window.bcModSdk = (function() {
          const e2 = { version: o, apiVersion: 1, registerMod: g, getModsInfo: h, getPatchingInfo: p, errorReporterHooks: Object.seal({ apiEndpointEnter: null, hookEnter: null, hookChainExit: null }) };
          return m = e2, Object.freeze(e2);
        })() : (n(window.bcModSdk) || e("Failed to init Mod SDK: Name already in use"), 1 !== window.bcModSdk.apiVersion && e(`Failed to init Mod SDK: Different version already loaded ('1.2.0' vs '${window.bcModSdk.version}')`), window.bcModSdk.version !== o && alert(`Mod SDK warning: Loading different but compatible versions ('1.2.0' vs '${window.bcModSdk.version}')
One of mods you are using is using an old version of SDK. It will work for now but please inform author to update`), window.bcModSdk);
        return "undefined" != typeof exports && (Object.defineProperty(exports, "__esModule", { value: true }), exports.default = y), y;
      })();
    }
  });

  // src/sdk.ts
  var import_bondage_club_mod_sdk = __toESM(require_bcmodsdk());
  var VERSION = "1.1.1";
  var MOD_NAME = "BetterChat";
  var MOD_FULL_NAME = "Better Chat";
  var REPOSITORY = "https://github.com/TheSecretCoder123/BetterChat";
  var modApi = null;
  function api() {
    modApi ??= import_bondage_club_mod_sdk.default.registerMod({
      name: MOD_NAME,
      fullName: MOD_FULL_NAME,
      version: VERSION,
      repository: REPOSITORY
    });
    return modApi;
  }
  var HookPriority = {
    OBSERVE: 0,
    ADD_BEHAVIOR: 1,
    MODIFY_BEHAVIOR: 5,
    OVERRIDE_BEHAVIOR: 10
  };
  function hook(name, priority, fn) {
    if (typeof globalThis[name] !== "function") {
      console.warn(`[${MOD_FULL_NAME}] ${name} not found in this game version; skipping that hook`);
      return;
    }
    api().hookFunction(name, priority, fn);
  }
  function isModLoaded(name) {
    try {
      return import_bondage_club_mod_sdk.default.getModsInfo().some((m) => m.name === name);
    } catch {
      return false;
    }
  }
  function log(...args) {
    console.log(`%c[${MOD_FULL_NAME}]`, "color: #4fa3e0; font-weight: bold", ...args);
  }

  // src/settings.ts
  var DEFAULT_SPLIT_PERCENT = 50;
  var MIN_SPLIT_PERCENT = 50;
  var MAX_SPLIT_PERCENT = 80;
  var CHAT_FONT_SIZES = [
    { label: "Very Small", scale: 0.6 },
    { label: "Small", scale: 0.72 },
    { label: "Medium", scale: 0.85 },
    { label: "Large (game default)", scale: 1 },
    { label: "Very Large", scale: 1.2 }
  ];
  var DEFAULT_CHAT_FONT_SIZE = 3;
  var DEFAULT_DOCK_PERCENT = 35;
  var MIN_DOCK_PERCENT = 15;
  var MAX_DOCK_PERCENT = 70;
  var STORAGE_KEY = "BetterChat.Settings";
  var QOC_PREFS_KEY = "QOC_CLIENT_PREFERENCES";
  function defaults() {
    return {
      resizer: { enabled: true, splitPercent: DEFAULT_SPLIT_PERCENT, showDivider: true },
      fontSize: DEFAULT_CHAT_FONT_SIZE,
      whispers: { enabled: true, dockPercent: DEFAULT_DOCK_PERCENT, collapsed: false },
      roomMessages: { memberNumbers: true }
    };
  }
  function savedNumber(n, min, max, fallback) {
    return typeof n === "number" && Number.isFinite(n) ? CommonClamp(Math.round(n), min, max) : fallback;
  }
  function sanitise(raw) {
    const d = defaults();
    return {
      resizer: {
        enabled: typeof raw?.resizer?.enabled === "boolean" ? raw.resizer.enabled : d.resizer.enabled,
        splitPercent: savedNumber(raw?.resizer?.splitPercent, MIN_SPLIT_PERCENT, MAX_SPLIT_PERCENT, d.resizer.splitPercent),
        showDivider: typeof raw?.resizer?.showDivider === "boolean" ? raw.resizer.showDivider : d.resizer.showDivider
      },
      fontSize: savedNumber(raw?.fontSize, 0, CHAT_FONT_SIZES.length - 1, d.fontSize),
      whispers: {
        enabled: typeof raw?.whispers?.enabled === "boolean" ? raw.whispers.enabled : d.whispers.enabled,
        dockPercent: savedNumber(raw?.whispers?.dockPercent, MIN_DOCK_PERCENT, MAX_DOCK_PERCENT, d.whispers.dockPercent),
        collapsed: typeof raw?.whispers?.collapsed === "boolean" ? raw.whispers.collapsed : d.whispers.collapsed
      },
      roomMessages: {
        memberNumbers: typeof raw?.roomMessages?.memberNumbers === "boolean" ? raw.roomMessages.memberNumbers : d.roomMessages.memberNumbers
      }
    };
  }
  function fromQoC() {
    try {
      const raw = localStorage.getItem(QOC_PREFS_KEY);
      const r = raw ? JSON.parse(raw)?.chatResizer : null;
      if (!r || typeof r !== "object") return null;
      return {
        resizer: {
          enabled: true,
          splitPercent: r.splitPercent ?? DEFAULT_SPLIT_PERCENT,
          showDivider: r.showDivider ?? true
        },
        fontSize: r.fontSize ?? DEFAULT_CHAT_FONT_SIZE
      };
    } catch {
      return null;
    }
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return sanitise(JSON.parse(raw));
    } catch {
    }
    const migrated = fromQoC();
    return sanitise(migrated ? { ...defaults(), ...migrated } : defaults());
  }
  var settings = defaults();
  function loadSettings() {
    Object.assign(settings, load());
  }
  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.warn("[Better Chat] Could not save settings", e);
    }
  }
  function qocResizerEnabled() {
    try {
      const raw = localStorage.getItem(QOC_PREFS_KEY);
      return !!(raw && JSON.parse(raw)?.chatResizer?.enabled);
    } catch {
      return false;
    }
  }

  // src/modules/resizer.ts
  var dividerElement = null;
  var isDragging = false;
  var ACTIVE_CLASS = "bcc-resizer-active";
  var FONT_CLASS = "bcc-chat-font";
  function qocResizerInCharge() {
    return isModLoaded("QoC") && !!document.getElementById("qoc-resizer-styles") && qocResizerEnabled();
  }
  function resizerActive() {
    return settings.resizer.enabled && !qocResizerInCharge();
  }
  function qocFontInCharge() {
    return !!document.body?.classList.contains("qoc-chat-font");
  }
  function getChatFontSize() {
    const i = settings.fontSize;
    return typeof i === "number" && i >= 0 && i < CHAT_FONT_SIZES.length ? Math.round(i) : DEFAULT_CHAT_FONT_SIZE;
  }
  function applyChatFontSize() {
    const scale = CHAT_FONT_SIZES[getChatFontSize()].scale;
    document.documentElement.style.setProperty("--bcc-chat-font-scale", String(scale));
    document.body?.classList.toggle(FONT_CLASS, scale !== 1 && !qocFontInCharge());
    const chatInput = document.getElementById("InputChat");
    if (chatInput && typeof ChatRoomInputResize === "function") {
      try {
        ChatRoomInputResize(chatInput);
      } catch (_) {
      }
    }
  }
  function setChatFontSize(index, persist = true) {
    settings.fontSize = CommonClamp(Math.round(index), 0, CHAT_FONT_SIZES.length - 1);
    if (persist) saveSettings();
    applyChatFontSize();
  }
  var lastLayout = null;
  var MAX_CHARACTER_ROWS = 4;
  function chooseCharacterLayout(count, viewWidth) {
    if (count <= 1) return { rows: 1, perRow: 1, space: viewWidth / 2, zoom: 1 };
    let best = null;
    for (let rows = 1; rows <= Math.min(MAX_CHARACTER_ROWS, count); rows++) {
      const perRow = Math.ceil(count / rows);
      if (Math.ceil(count / perRow) !== rows) continue;
      const space = viewWidth / perRow;
      const zoom = Math.min(1, space / (rows === 1 ? 380 : 400), 1 / rows);
      if (!best || zoom > best.zoom + 1e-3) best = { rows, perRow, space, zoom };
    }
    return best;
  }
  function hasNativeSplit() {
    return typeof ChatRoomMapViewSetSplitPosition === "function" && typeof ChatRoomMapViewSplitPosition === "number";
  }
  function isInChatRoom() {
    return typeof CurrentScreen !== "undefined" && CurrentScreen === "ChatRoom";
  }
  function isCharacterViewActive() {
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
  function getGraphicWidth() {
    if (!resizerActive()) return 1e3;
    const pct = CommonClamp(settings.resizer.splitPercent, MIN_SPLIT_PERCENT, MAX_SPLIT_PERCENT);
    return Math.round(pct / 100 * MainCanvasWidth);
  }
  function setSplitPercent(percent, persist = true) {
    const clamped = CommonClamp(Math.round(percent), MIN_SPLIT_PERCENT, MAX_SPLIT_PERCENT);
    settings.resizer.splitPercent = clamped;
    if (persist) saveSettings();
    applyChatDimensions();
  }
  function ensureNativeSplitMax(width) {
    if (typeof ChatRoomMapViewSplitPositionMax === "number" && ChatRoomMapViewSplitPositionMax < width) {
      ChatRoomMapViewSplitPositionMax = width;
    }
  }
  function updateActiveClass() {
    document.body?.classList.toggle(ACTIVE_CLASS, resizerActive() && isCharacterViewActive());
  }
  function applyChatDimensions() {
    if (qocResizerInCharge()) {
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
  function setDividerHidden() {
    if (dividerElement && dividerElement.style.display !== "none") dividerElement.style.display = "none";
  }
  function chatColumnVisible(chat) {
    return !!chat && !chat.hidden && ElementCheckVisibility(chat);
  }
  function updateDividerPosition() {
    if (!dividerElement) return;
    const wrapper = document.getElementById("chat-room-wrapper");
    const chat = document.getElementById("chat-room-div");
    if (!isCharacterViewActive() || !resizerActive() || !settings.resizer.showDivider || typeof CurrentCharacter !== "undefined" && CurrentCharacter !== null || wrapper !== null && wrapper.hidden || // The divider separates the characters from the chat, so it goes whenever the chat isn't on screen
    // (character dialogs, profiles and anything else drawn over the chat column)
    !chatColumnVisible(chat)) {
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
  function createDividerElement() {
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
    dividerElement.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      isDragging = true;
      dividerElement?.setPointerCapture(e.pointerId);
      innerLine.style.backgroundColor = "rgba(100, 220, 255, 1)";
      innerLine.style.width = "5px";
    });
    dividerElement.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const canvas = typeof MainCanvas !== "undefined" ? MainCanvas.canvas : document.getElementById("MainCanvas");
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const canvasX = (e.clientX - rect.left) / rect.width * MainCanvasWidth;
      setSplitPercent(canvasX / MainCanvasWidth * 100, false);
    });
    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        dividerElement?.releasePointerCapture(e.pointerId);
      } catch (_) {
      }
      innerLine.style.backgroundColor = "rgba(255, 255, 255, 0.25)";
      innerLine.style.width = "3px";
      saveSettings();
    };
    dividerElement.addEventListener("pointerup", endDrag);
    dividerElement.addEventListener("pointercancel", endDrag);
    dividerElement.addEventListener("dblclick", (e) => {
      e.preventDefault();
      e.stopPropagation();
      setSplitPercent(DEFAULT_SPLIT_PERCENT);
    });
    document.body.appendChild(dividerElement);
  }
  var observedTopMenu = null;
  var lastTopMenuHeight = -1;
  var topMenuObserver = typeof ResizeObserver === "function" ? new ResizeObserver((entries) => {
    const height = Math.round(entries[entries.length - 1].contentRect.height);
    if (height === lastTopMenuHeight) return;
    lastTopMenuHeight = height;
    const chatInput = document.getElementById("InputChat");
    if (chatInput && typeof ChatRoomInputResize === "function") {
      try {
        ChatRoomInputResize(chatInput);
      } catch (_) {
      }
    }
  }) : null;
  function watchTopMenu() {
    const menu = document.getElementById("chat-room-top-menu");
    if (!topMenuObserver || !menu || menu === observedTopMenu) return;
    if (observedTopMenu) topMenuObserver.unobserve(observedTopMenu);
    observedTopMenu = menu;
    lastTopMenuHeight = -1;
    topMenuObserver.observe(menu);
  }
  function initResizer() {
    const native = hasNativeSplit();
    const styleEl = document.createElement("style");
    styleEl.id = "bcc-resizer-styles";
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
      if (typeof ChatRoomActivateView === "function") {
        hook("ChatRoomActivateView", HookPriority.ADD_BEHAVIOR, (args, next) => {
          const result = next(args);
          applyChatDimensions();
          return result;
        });
      }
    } else {
      hook("ChatRoomClick", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        const event = args[0];
        if (!resizerActive()) return next(args);
        if (Player.ArousalSettings != null && Player.ArousalSettings.OrgasmTimer != null && typeof Player.ArousalSettings.OrgasmTimer === "number" && !isNaN(Player.ArousalSettings.OrgasmTimer) && Player.ArousalSettings.OrgasmTimer > 0) {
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
    hook("ChatRoomCharacterViewLoopCharacters", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
      if (!resizerActive()) return next(args);
      const callback = args[0];
      const charCount = typeof ChatRoomCharacterDrawlist !== "undefined" ? ChatRoomCharacterDrawlist.length : 0;
      if (charCount === 0) return;
      const viewWidth = getGraphicWidth();
      const viewHeight = typeof ChatRoomCharacterViewHeight !== "undefined" ? ChatRoomCharacterViewHeight : 1e3;
      const target = chooseCharacterLayout(charCount, viewWidth);
      let weight = typeof ChatRoomCharacterViewSlideWeight !== "undefined" ? ChatRoomCharacterViewSlideWeight : 9;
      const frametimeAdjustment = typeof TimerRunInterval !== "undefined" ? TimerRunInterval / (1e3 / 30) : 1;
      if (ChatRoomCharacterViewInitialize || !(Player.GraphicsSettings && Player.GraphicsSettings.SmoothZoom)) {
        ChatRoomCharacterViewInitialize = false;
        weight = 0;
      }
      const zoomFrameStep = (current) => (current * weight + target.zoom) / (weight + 1);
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
      const rowHeight = viewHeight * zoom;
      const top = Math.max(0, (viewHeight - target.rows * rowHeight) / 2);
      const slotOffset = (target.space - 500 * zoom) / 2;
      lastLayout = { rows: target.rows, perRow: target.perRow, top, rowHeight, viewWidth };
      for (let C = 0; C < charCount; C++) {
        const row = Math.floor(C / target.perRow);
        const col = C % target.perRow;
        const inRow = Math.min(target.perRow, charCount - row * target.perRow);
        const rowStart = (viewWidth - inRow * target.space) / 2;
        const CharX = rowStart + slotOffset + col * target.space;
        const CharY = top + row * rowHeight;
        if (callback(C, CharX, CharY, target.space, zoom)) break;
      }
    });
    hook("ChatRoomCharacterViewDraw", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
      if (!resizerActive()) return next(args);
      const backgroundURL = DrawGetBackgroundURL(false);
      const viewHeight = typeof ChatRoomCharacterViewHeight !== "undefined" ? ChatRoomCharacterViewHeight : 1e3;
      const opts = {
        inverted: Player.GraphicsSettings?.InvertRoom && Player.IsInverted(),
        blur: typeof Player.GetBlurLevel === "function" ? Player.GetBlurLevel() : 0,
        darken: typeof DrawGetDarkFactor === "function" ? DrawGetDarkFactor() : 0,
        tints: typeof Player.GetTints === "function" ? Player.GetTints() : [],
        sizeMode: ChatRoomData?.Custom?.SizeMode
      };
      ChatRoomCharacterViewLoopCharacters((charIdx, charX, charY, _space, roomZoom) => {
        if (backgroundURL && lastLayout && charIdx % lastLayout.perRow === 0) {
          const bgRect = lastLayout.rows === 1 ? RectMakeRect(0, 0, lastLayout.viewWidth, viewHeight) : RectMakeRect(0, lastLayout.top + charIdx / lastLayout.perRow * lastLayout.rowHeight, lastLayout.viewWidth, lastLayout.rowHeight);
          DrawRoomBackground(backgroundURL, bgRect, opts);
        }
        if (ChatRoomCharacterDrawlist && ChatRoomCharacterDrawlist[charIdx]) {
          DrawCharacter(ChatRoomCharacterDrawlist[charIdx], charX, charY, roomZoom);
          DrawStatus(ChatRoomCharacterDrawlist[charIdx], charX, charY, roomZoom);
          if (ChatRoomCharacterDrawlist[charIdx].MemberNumber != null) {
            ChatRoomCharacterViewDrawOverlay(ChatRoomCharacterDrawlist[charIdx], charX, charY, roomZoom);
          }
        }
      });
    });
    hook("ChatRoomLoad", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const result = next(args);
      if (result && typeof result.then === "function") {
        result.then(() => applyChatDimensions()).catch(() => {
        });
      } else {
        applyChatDimensions();
      }
      return result;
    });
    hook("ChatRoomRun", HookPriority.OBSERVE, (args, next) => {
      const result = next(args);
      updateDividerPosition();
      return result;
    });
    window.addEventListener("resize", () => {
      updateDividerPosition();
    });
    setInterval(() => {
      const wantFont = CHAT_FONT_SIZES[getChatFontSize()].scale !== 1 && !qocFontInCharge();
      if (document.body && document.body.classList.contains(FONT_CLASS) !== wantFont) applyChatFontSize();
      if (!isInChatRoom()) {
        setDividerHidden();
        document.body?.classList.remove(ACTIVE_CLASS);
      }
    }, 500);
    setInterval(() => {
      if (dividerElement && dividerElement.style.display !== "none") updateDividerPosition();
    }, 100);
    applyChatDimensions();
  }

  // src/modules/whisperDock.ts
  var DOCK_ID = "bcc-whisper-dock";
  var LOG_ID = "bcc-whisper-log";
  var INPUT_ID = "bcc-whisper-input";
  var BOT_ID = "bcc-whisper-bot";
  var SEND_ID = "bcc-whisper-send";
  var MAX_MESSAGES_PER_TAB = 400;
  var MAX_INPUT_LINES = 5;
  var TAB_TEXT_SCALE = 0.85;
  var tabs = /* @__PURE__ */ new Map();
  var activeMember = null;
  var dock = null;
  var tabBar = null;
  var logEl = null;
  var replyBar = null;
  var replyText = null;
  var inputEl = null;
  var pickerEl = null;
  var sendingFor = null;
  var history = [];
  var historyIndex = 0;
  function whispersEnabled() {
    return settings.whispers.enabled;
  }
  function playerNumber() {
    return typeof Player !== "undefined" && typeof Player.MemberNumber === "number" ? Player.MemberNumber : null;
  }
  function parseMember(value) {
    return value ? CommonParseInt(value) : null;
  }
  function partnerOf(div) {
    const sender = parseMember(div.dataset.sender);
    const target = parseMember(div.dataset.target);
    if (sender == null) return null;
    return sender === playerNumber() ? target : sender;
  }
  function roomCharacter(member) {
    return typeof ChatRoomCharacter !== "undefined" ? ChatRoomCharacter.find((c) => c.MemberNumber === member) : void 0;
  }
  function displayName(member) {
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
  function scrollToEnd() {
    if (logEl) ElementScrollToEnd(logEl);
  }
  function mainInput() {
    return document.getElementById("InputChat");
  }
  function resizeChatLog() {
    const input = mainInput();
    if (input && typeof ChatRoomInputResize === "function") {
      try {
        ChatRoomInputResize(input);
      } catch {
      }
    }
  }
  function findMessage(msgId) {
    if (!logEl) return null;
    try {
      return logEl.querySelector(`[msgid="${CSS.escape(msgId)}"]`)?.parentElement ?? null;
    } catch {
      return null;
    }
  }
  function ensureTab(member) {
    let tab = tabs.get(member);
    if (!tab) {
      const log2 = document.createElement("div");
      log2.className = "bcc-tab-log";
      log2.dataset.member = String(member);
      log2.hidden = true;
      tab = { member, name: displayName(member), log: log2, unread: 0, draft: "", replyId: null, present: !!roomCharacter(member) };
      tabs.set(member, tab);
      buildDock();
      logEl.appendChild(log2);
    }
    return tab;
  }
  function openWhisper(member, focus) {
    if (!whispersEnabled() || member < 0) return;
    ensureTab(member);
    activate(member, focus);
  }
  function activate(member, focus) {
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
  function closeTab(member) {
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
  function totalUnread() {
    let n = 0;
    for (const t of tabs.values()) n += t.unread;
    return n;
  }
  function renderTabs() {
    if (!tabBar) return;
    const list = tabBar.querySelector(".bcc-tab-list");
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
      const close2 = document.createElement("span");
      close2.className = "bcc-tab-close";
      close2.textContent = "\xD7";
      close2.title = "Close this whisper tab";
      close2.addEventListener("click", (e) => {
        e.stopPropagation();
        closeTab(tab.member);
      });
      btn.appendChild(close2);
      btn.addEventListener("click", () => activate(tab.member, true));
      btn.addEventListener("auxclick", (e) => {
        if (e.button === 1) {
          e.preventDefault();
          closeTab(tab.member);
        }
      });
      list.appendChild(btn);
    }
    const collapse = tabBar.querySelector(".bcc-collapse");
    const unread = totalUnread();
    collapse.textContent = settings.whispers.collapsed ? unread > 0 ? `\u25B4 ${unread}` : "\u25B4" : "\u25BE";
    collapse.title = settings.whispers.collapsed ? "Show the whisper panel" : "Shrink the whisper panel to its tabs";
  }
  function refreshPresence() {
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
  function updatePlaceholder() {
    if (!inputEl) return;
    const tab = activeMember != null ? tabs.get(activeMember) : void 0;
    inputEl.placeholder = tab ? tab.present ? `Whisper to ${tab.name}` : `${tab.name} isn't in this room` : "";
  }
  function setCollapsed(collapsed) {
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
  function updateVisibility() {
    if (!dock) return;
    const show = whispersEnabled() && tabs.size > 0;
    dock.hidden = !show;
    dock.classList.toggle("bcc-collapsed", settings.whispers.collapsed);
    applyDockHeight();
    resizeChatLog();
  }
  function applyDockHeight() {
    if (!dock) return;
    const pct = CommonClamp(settings.whispers.dockPercent, MIN_DOCK_PERCENT, MAX_DOCK_PERCENT);
    dock.style.height = settings.whispers.collapsed ? "auto" : `${pct}%`;
  }
  function refreshWhisperDock() {
    if (!whispersEnabled()) hidePicker();
    updateVisibility();
  }
  function prependMetadata(div) {
    if (typeof ChatRoomGetMetadataElem === "function" && div.classList.contains("ChatMessage") && !Array.from(div.children).some((c) => c.classList.contains("chat-room-metadata"))) {
      try {
        div.prepend(ChatRoomGetMetadataElem(div.dataset.time ?? "", div.dataset.sender));
      } catch {
      }
    }
  }
  function addToTab(tab, div, fromPlayer) {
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
  function isWhisper(div) {
    return div.classList.contains("ChatMessageWhisper") && !div.classList.contains("ChatMessageBeep");
  }
  function routeWhisper(div) {
    const member = partnerOf(div);
    if (member == null) return false;
    const tab = ensureTab(member);
    if (tab.name.startsWith("#")) tab.name = displayName(member);
    prependMetadata(div);
    addToTab(tab, div, parseMember(div.dataset.sender) === playerNumber());
    return true;
  }
  function notice(member, text) {
    const tab = ensureTab(member);
    const div = document.createElement("div");
    div.className = "ChatMessage ChatMessageLocalMessage ChatMessageNonDialogue bcc-notice";
    div.textContent = text;
    addToTab(tab, div, true);
  }
  function isEmoteLike(msg) {
    if (msg.startsWith("*")) return true;
    if (/^\/(me|action|attempt)\s/i.test(msg)) return true;
    return !!(Player?.ChatSettings?.MuStylePoses && msg.startsWith(":") && msg.length > 3);
  }
  function emoteAsWhisperText(msg) {
    let text = msg.replace(/^\/(me|action)\s+/i, "*").replace(/^\/attempt\s+/i, "*");
    if (Player?.ChatSettings?.MuStylePoses) text = text.replace(/^(:+)/, (_m, c) => "*".repeat(c.length));
    return text;
  }
  function withRoomBoxFor(member, text, send) {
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
      if (typeof ChatRoomLastMessage !== "undefined" && ChatRoomLastMessage.length > historyLength) {
        ChatRoomLastMessage.splice(historyLength);
        ChatRoomLastMessageIndex = ChatRoomLastMessage.length;
      }
      box.dispatchEvent(new InputEvent("input"));
    }
    return sent;
  }
  function sendFromPanel() {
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
    let sent;
    if (isEmoteLike(msg)) {
      const text = emoteAsWhisperText(msg);
      if (typeof ServerChatMessageMaxLength === "number" && text.length > ServerChatMessageMaxLength) {
        notice(member, "That message is too long to send.");
        return;
      }
      let status = false;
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
  function renderReply() {
    if (!replyBar || !replyText) return;
    const tab = activeMember != null ? tabs.get(activeMember) : void 0;
    if (tab?.replyId && !findMessage(tab.replyId)) tab.replyId = null;
    if (!tab?.replyId) {
      replyBar.hidden = true;
      return;
    }
    let name = null;
    try {
      name = ChatRoomMessageGetReplyName(tab.replyId, true);
    } catch {
    }
    replyText.textContent = `Replying to ${name || "a message"}`;
    replyBar.hidden = false;
  }
  function autoGrow() {
    if (!inputEl) return;
    inputEl.style.height = "auto";
    const lineHeight = parseFloat(getComputedStyle(inputEl).lineHeight) || 20;
    inputEl.style.height = `${Math.min(inputEl.scrollHeight, lineHeight * MAX_INPUT_LINES + 8)}px`;
  }
  function focusInput() {
    setTimeout(() => inputEl?.focus(), 60);
  }
  function onInputKeyDown(e) {
    e.stopPropagation();
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      sendFromPanel();
    } else if (e.key === "Escape") {
      const tab = activeMember != null ? tabs.get(activeMember) : void 0;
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
  function hidePicker() {
    if (pickerEl) pickerEl.hidden = true;
  }
  function togglePicker() {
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
      b.textContent = `${displayName(C.MemberNumber)} (${C.MemberNumber})`;
      b.addEventListener("click", () => {
        hidePicker();
        openWhisper(C.MemberNumber, true);
      });
      pickerEl.appendChild(b);
    }
    pickerEl.hidden = false;
  }
  function buildDock() {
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
    replyClose.textContent = "\xD7";
    replyClose.title = "Cancel the reply";
    replyClose.addEventListener("click", () => {
      const tab = activeMember != null ? tabs.get(activeMember) : void 0;
      if (tab) tab.replyId = null;
      renderReply();
    });
    replyBar.append(replyText, replyClose);
    const bot = document.createElement("div");
    bot.id = BOT_ID;
    inputEl = document.createElement("textarea");
    inputEl.id = INPUT_ID;
    inputEl.rows = 1;
    inputEl.maxLength = 1e4;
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
      if (pickerEl && !pickerEl.hidden && !pickerEl.contains(e.target)) hidePicker();
    });
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(() => resizeChatLog()).observe(dock);
    }
  }
  function attachGrip(grip) {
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
      const pct = (rect.bottom - e.clientY) / rect.height * 100;
      settings.whispers.dockPercent = CommonClamp(Math.round(pct), MIN_DOCK_PERCENT, MAX_DOCK_PERCENT);
      applyDockHeight();
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false;
      grip.classList.remove("bcc-dragging");
      try {
        grip.releasePointerCapture(e.pointerId);
      } catch {
      }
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
  var observedLog = null;
  var logObserver = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "attributes") {
        mirrorLogAttributes();
        continue;
      }
      if (!whispersEnabled()) continue;
      for (const node of r.addedNodes) {
        if (node instanceof HTMLElement && isWhisper(node) && node.parentElement === observedLog) {
          routeWhisper(node);
        }
      }
    }
  });
  function mirrorLogAttributes() {
    const room = document.getElementById("TextAreaChatLog");
    if (!room || !logEl) return;
    for (const a of Array.from(logEl.attributes)) {
      if (a.name.startsWith("data-") && !room.hasAttribute(a.name)) logEl.removeAttribute(a.name);
    }
    for (const a of Array.from(room.attributes)) {
      if (a.name.startsWith("data-") && logEl.getAttribute(a.name) !== a.value) logEl.setAttribute(a.name, a.value);
    }
  }
  function syncFontToRoom() {
    const room = document.getElementById("TextAreaChatLog");
    const box = mainInput();
    if (room && logEl) {
      const size = getComputedStyle(room).fontSize;
      if (size && logEl.style.fontSize !== size) logEl.style.fontSize = size;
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
  function mount() {
    const column = document.getElementById("chat-room-div");
    if (!column) return;
    buildDock();
    if (dock.parentElement !== column) {
      column.appendChild(dock);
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
  var ID_MAP = [
    [/#TextAreaChatLog(?![\w-])/g, `#${LOG_ID}`],
    [/#InputChat(?![\w-])/g, `#${INPUT_ID}`],
    [/#chat-room-bot(?![\w-])/g, `#${BOT_ID}`],
    [/#chat-room-send(?![\w-])/g, `#${SEND_ID}`]
  ];
  var ID_TEST = /#(TextAreaChatLog|InputChat|chat-room-bot|chat-room-send)(?![\w-])/;
  var copySheet = null;
  var copyStyleEl = null;
  function copyRules(rules, seen) {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSImportRule) {
        try {
          if (rule.styleSheet) copyRules(rule.styleSheet.cssRules, seen);
        } catch {
        }
        continue;
      }
      copyRuleText(rule.cssText, seen);
    }
  }
  function copyRuleText(text, seen) {
    if (!ID_TEST.test(text)) return;
    let copy = text;
    for (const [re, id] of ID_MAP) copy = copy.replace(re, id);
    if (seen.has(copy)) return;
    seen.add(copy);
    try {
      copySheet.insertRule(copy, copySheet.cssRules.length);
    } catch {
    }
  }
  function copyChatStyles() {
    if (!copyStyleEl || !copyStyleEl.isConnected) {
      copyStyleEl = document.createElement("style");
      copyStyleEl.id = "bcc-copied-chat-styles";
      document.head.appendChild(copyStyleEl);
      copySheet = copyStyleEl.sheet;
    }
    if (!copySheet) return;
    while (copySheet.cssRules.length) copySheet.deleteRule(copySheet.cssRules.length - 1);
    const seen = /* @__PURE__ */ new Set();
    const own = new Set(Array.from(document.querySelectorAll('style[id^="bcc-"]')).map((s) => s.sheet));
    const read = /* @__PURE__ */ new Set();
    for (const sheet of Array.from(document.styleSheets)) {
      if (own.has(sheet)) continue;
      try {
        copyRules(sheet.cssRules, seen);
        read.add(sheet);
      } catch {
      }
    }
    for (const link of Array.from(document.querySelectorAll('link[rel~="stylesheet"][href]'))) {
      if (link.sheet && read.has(link.sheet)) continue;
      for (const text of remoteRules(link.href) ?? []) copyRuleText(text, seen);
    }
  }
  var remoteSheets = /* @__PURE__ */ new Map();
  function remoteRules(href) {
    const known = remoteSheets.get(href);
    if (known !== void 0) return known === "loading" ? null : known;
    remoteSheets.set(href, "loading");
    fetch(href, { mode: "cors", credentials: "omit" }).then((response) => response.ok ? response.text() : Promise.reject(new Error(String(response.status)))).then((text) => {
      remoteSheets.set(href, parseSheet(text));
      scheduleCopyStyles();
    }).catch(() => remoteSheets.set(href, null));
    return null;
  }
  function parseSheet(text) {
    const texts = (rules) => Array.from(rules, (rule) => rule.cssText);
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(text);
      return texts(sheet.cssRules);
    } catch {
    }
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
  var copyTimer = null;
  function scheduleCopyStyles() {
    if (copyTimer) return;
    copyTimer = setTimeout(() => {
      copyTimer = null;
      copyChatStyles();
      syncFontToRoom();
    }, 250);
  }
  var OWN_STYLES = `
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
  function initWhisperDock() {
    const style = document.createElement("style");
    style.id = "bcc-whisper-styles";
    style.textContent = OWN_STYLES;
    document.head.appendChild(style);
    buildDock();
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
    hook("ChatRoomSetTarget", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
      const member = args[0];
      if (whispersEnabled() && typeof member === "number" && member >= 0) {
        openWhisper(member, true);
        return next([-1]);
      }
      return next(args);
    });
    hook("ChatRoomMessageSetReply", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
      const msgId = args[0];
      const el2 = typeof msgId === "string" && whispersEnabled() ? findMessage(msgId) : null;
      if (el2) {
        const member = partnerOf(el2);
        const tab = member != null ? tabs.get(member) : void 0;
        if (tab) {
          tab.replyId = msgId;
          activate(tab.member, true);
          return;
        }
      }
      return next(args);
    });
    hook("ChatRoomMessageGetById", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const found = next(args);
      if (found || typeof args[0] !== "string") return found;
      return findMessage(args[0]);
    });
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
      if (now - lastPresence > 1e3) {
        lastPresence = now;
        refreshPresence();
      }
      return result;
    });
    document.addEventListener(
      "click",
      (e) => {
        if (!whispersEnabled()) return;
        const target = e.target;
        const button = target?.closest?.(".ChatMessageName, .ReplyButton");
        if (!button) return;
        const message = button.parentElement;
        if (!message?.classList.contains("ChatMessage")) return;
        if (message.classList.contains("ChatMessageBeep")) return;
        if (button.classList.contains("ReplyButton") && !message.classList.contains("ChatMessageWhisper")) return;
        if (!message.closest(`#TextAreaChatLog, #${LOG_ID}`)) return;
        const sender = parseMember(message.dataset.sender);
        const member = message.classList.contains("ChatMessageWhisper") ? partnerOf(message) : sender;
        if (member == null || member === playerNumber()) return;
        if (!roomCharacter(member)) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        openWhisper(member, true);
      },
      true
    );
    new MutationObserver(() => scheduleCopyStyles()).observe(document.head, { childList: true });
    if (whispersEnabled() && typeof ChatRoomTargetMemberNumber === "number" && ChatRoomTargetMemberNumber >= 0) {
      const member = ChatRoomTargetMemberNumber;
      try {
        ChatRoomSetTarget(member);
      } catch {
      }
    }
    mount();
  }

  // src/modules/memberNumbers.ts
  var ENTER_LEAVE = ["ServerEnter", "ServerLeave", "ServerDisconnect"];
  function initMemberNumbers() {
    hook("ChatRoomGetSourceCharacterSubstitutions", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const substitutions = next(args);
      const [data, character] = args;
      if (!settings.roomMessages.memberNumbers) return substitutions;
      if (!data || !ENTER_LEAVE.includes(data.Content)) return substitutions;
      const number = character?.MemberNumber;
      if (typeof number !== "number") return substitutions;
      const tag = `#${number}`;
      return substitutions.map(
        (s) => s[0] === "SourceCharacter" && !s[1].includes(tag) ? [s[0], `${s[1]} ${tag}`, ...s.slice(2)] : s
      );
    });
  }

  // src/ui/settingsScreen.ts
  var ROOT_ID = "bcc-settings";
  var CSS2 = `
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
  var root = null;
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function card(title, desc) {
    const c = el("div", "bcc-s-card");
    c.append(el("h2", void 0, title), el("p", void 0, desc));
    return c;
  }
  function toggleRow(title, desc, get, set) {
    const row = el("div", "bcc-s-row");
    const text = el("div");
    text.append(el("b", void 0, title), el("p", void 0, desc));
    const sw = el("div", "bcc-s-switch");
    sw.classList.toggle("on", get());
    row.append(text, sw);
    row.addEventListener("click", () => {
      set(!get());
      render();
    });
    return row;
  }
  function slider(min, max, value, label, onInput, onChange) {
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
  function render() {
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
    const w = card(
      "Whisper panel",
      "Whispers go into a panel under the room chat, with a tab for each person and a typing box of its own. The room chat's typing box is then always public. Click a name in the chat, use Whisper on a character, or press + in the panel to start one."
    );
    w.append(
      toggleRow("Separate whispers from room chat", "When off, whispers stay in the room chat as the game normally shows them.", () => settings.whispers.enabled, (v) => {
        settings.whispers.enabled = v;
        saveSettings();
        refreshWhisperDock();
      })
    );
    const dockSlider = slider(
      MIN_DOCK_PERCENT,
      MAX_DOCK_PERCENT,
      settings.whispers.dockPercent,
      (v) => `Panel height: ${v}% of the chat`,
      (v) => {
        settings.whispers.dockPercent = v;
        applyDockHeight();
      },
      (v) => {
        settings.whispers.dockPercent = v;
        saveSettings();
        applyDockHeight();
      }
    );
    if (!settings.whispers.enabled) dockSlider.classList.add("bcc-s-disabled");
    w.append(dockSlider);
    const wp = el("p", void 0, "You can also drag the top edge of the panel. Emotes typed in the panel (*, /me) are whispered rather than shown to the whole room.");
    w.append(wp);
    body.append(w);
    const m = card("Room messages", "How the room chat shows people coming and going.");
    m.append(
      toggleRow(
        "Show member numbers when people enter and leave",
        'Adds the number to the "entered", "left" and "disconnected" lines, for example "(Helia #123456 entered.)", so alts and look-alike names are easy to tell apart.',
        () => settings.roomMessages.memberNumbers,
        (v) => {
          settings.roomMessages.memberNumbers = v;
          saveSettings();
        }
      )
    );
    body.append(m);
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
      })
    );
    const split = slider(
      MIN_SPLIT_PERCENT,
      MAX_SPLIT_PERCENT,
      settings.resizer.splitPercent || DEFAULT_SPLIT_PERCENT,
      (v) => `${v}% characters / ${100 - v}% chat`,
      (v) => setSplitPercent(v, false),
      (v) => setSplitPercent(v)
    );
    if (!settings.resizer.enabled) split.classList.add("bcc-s-disabled");
    splitBox.append(split);
    if (qoc) splitBox.classList.add("bcc-s-disabled");
    s.append(splitBox);
    body.append(s);
    const t = card("Chat text size", "Size of the chat messages and typing boxes, including the whisper panel. Large is the game's own size.");
    if (qocFontInCharge()) {
      t.append(el("div", "bcc-s-note", "Quality of Club is scaling the chat text, so its setting is used. Set Quality of Club's chat text size back to Large to use this one."));
    }
    const fontSlider = slider(
      0,
      CHAT_FONT_SIZES.length - 1,
      getChatFontSize(),
      (v) => CHAT_FONT_SIZES[v].label,
      (v) => setChatFontSize(v, false),
      (v) => setChatFontSize(v)
    );
    t.append(fontSlider);
    const ticks = el("div", "bcc-s-ticks");
    for (const size of CHAT_FONT_SIZES) ticks.append(el("span", void 0, size.label.replace(" (game default)", "")));
    t.append(ticks);
    body.append(t);
    const foot = el("div", "bcc-s-foot");
    foot.append(`${MOD_FULL_NAME} v${VERSION} \xB7 `);
    const link = el("a", void 0, "Source and updates");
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
  function open() {
    close();
    if (!document.getElementById(`${ROOT_ID}-css`)) {
      const style = document.createElement("style");
      style.id = `${ROOT_ID}-css`;
      style.textContent = CSS2;
      document.head.appendChild(style);
    }
    root = document.createElement("div");
    root.id = ROOT_ID;
    document.body.appendChild(root);
    render();
  }
  function close() {
    root?.remove();
    root = null;
  }
  var ICON = "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2b2b2b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg>`
  );
  function registerSettingsScreen() {
    if (typeof PreferenceRegisterExtensionSetting !== "function") return;
    PreferenceRegisterExtensionSetting({
      Identifier: "BetterChat",
      ButtonText: MOD_FULL_NAME,
      Image: ICON,
      load: open,
      run: () => {
      },
      click: () => {
      },
      exit: () => {
        close();
        return true;
      },
      unload: close
    });
  }

  // src/index.ts
  function start() {
    try {
      loadSettings();
      initResizer();
      initWhisperDock();
      initMemberNumbers();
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
})();
//# sourceMappingURL=bundle.js.map
