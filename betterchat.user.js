// ==UserScript==
// @name Better Chat
// @namespace https://www.bondageprojects.com/
// @version 1.0.1
// @description A resizable chat, adjustable text size and separate whisper panels for Bondage Club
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
// @updateURL https://raw.githubusercontent.com/TheSecretCoder123/BetterChat/main/betterchat.user.js
// @downloadURL https://raw.githubusercontent.com/TheSecretCoder123/BetterChat/main/betterchat.user.js
// ==/UserScript==

setTimeout(function () {
    const n = document.createElement("script");
    n.setAttribute("language", "JavaScript");
    n.setAttribute("crossorigin", "anonymous");
    n.setAttribute("src", "https://thesecretcoder123.github.io/BetterChat/bundle.js?v=" + Date.now());
    n.onload = () => n.remove();
    document.head.appendChild(n);
}, 1000);
