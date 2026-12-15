import { build } from "esbuild";
import fs from "fs";
import path from "path";

const pkg = JSON.parse(fs.readFileSync("./package.json", "utf-8"));
const BUNDLE_URL = "https://thesecretcoder123.github.io/BetterChat/bundle.js";
const LOADER_URL = "https://raw.githubusercontent.com/TheSecretCoder123/BetterChat/main/betterchat.user.js";

fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist");

await build({
    entryPoints: ["./src/index.ts"],
    bundle: true,
    sourcemap: true,
    outfile: "./dist/bundle.js",
    platform: "browser",
    format: "iife",
    target: "es2022",
    tsconfig: "./tsconfig.json",
    define: {
        BETTER_CHAT_VERSION: JSON.stringify(pkg.version),
    },
}).catch((err) => {
    console.error(err);
    process.exit(1);
});

// Userscript loader (Tampermonkey / Violentmonkey). It fetches the hosted bundle, so it rarely needs updating.
const userScript = `// ==UserScript==
// @name Better Chat
// @namespace https://www.bondageprojects.com/
// @version ${pkg.version}
// @description A resizable chat, adjustable text size and separate whisper panels for BC
// @author TheSecretCoder123
// @match *://*.bondageprojects.com/*
// @match *://bondageprojects.com/*
// @match *://*.bondageprojects.elementfx.com/*
// @match *://bondageprojects.elementfx.com/*
// @match *://*.bondageeurope.com/*
// @match *://bondageeurope.com/*
// @match *://*.bondage-europe.com/*
// @match *://bondage-europe.com/*
// @run-at document-end
// @grant none
// @updateURL ${LOADER_URL}
// @downloadURL ${LOADER_URL}
// ==/UserScript==

setTimeout(function () {
    const n = document.createElement("script");
    n.setAttribute("language", "JavaScript");
    n.setAttribute("crossorigin", "anonymous");
    n.setAttribute("src", "${BUNDLE_URL}?v=" + Date.now());
    n.onload = () => n.remove();
    document.head.appendChild(n);
}, 1000);
`;
fs.writeFileSync("./dist/BetterChat.user.js", userScript, "utf-8");

// Icon for add-on managers such as FUSAM.
fs.copyFileSync("./icon.png", "./dist/icon.png");
fs.writeFileSync("./betterchat.user.js", userScript, "utf-8");

const bookmarklet = `javascript:(function(){const n=document.createElement("script");n.setAttribute("language","JavaScript");n.setAttribute("crossorigin","anonymous");n.setAttribute("src","${BUNDLE_URL}?v="+Date.now());n.onload=()=>n.remove();document.head.appendChild(n);})();`;
fs.writeFileSync("./dist/BetterChat.bookmark.txt", bookmarklet, "utf-8");

console.log("Build completed:");
for (const f of fs.readdirSync("dist")) {
    console.log("  dist/" + f + "  " + (fs.statSync(path.join("dist", f)).size / 1024).toFixed(1) + " KB");
}
