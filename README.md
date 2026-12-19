# Better Chat

An add-on for the BC browser game that makes the chat easier to live with:

- **Whisper panel.** Whispers leave the room chat and go into a panel underneath it, with a tab for each person, an unread count on each tab and a typing box of its own. The room chat's typing box is then always public, so a whisper can't slip out to the whole room.
- **Resizable chat.** Drag the bar between the characters and the chat to share the screen the way you like. Busy rooms are laid out in up to four rows so everyone stays as large as possible.
- **Chat text size.** Five sizes from Very Small to Very Large, for the room chat and the whisper panel alike. Large is the game's own size.
- **Character name size.** Five sizes from Small to Huge for the names under people in the room. Normal is the game's own size. **Improve readability** adds a dark outline and lightens names that are too dark to read. Needs R135.
- **Member numbers on entry and exit.** "Entered", "left" and "disconnected" lines show the person's member number, for example "(Helia #123456 entered.)", so alts and look-alike names are easy to tell apart. It can be switched off in the settings.

## Installing

Pick one:

- **Userscript** (Tampermonkey or Violentmonkey): install [`betterchat.user.js`](https://raw.githubusercontent.com/TheSecretCoder123/BetterChat/main/betterchat.user.js). It always loads the latest build.
- **FUSAM / bookmark / console:** load `https://thesecretcoder123.github.io/BetterChat/bundle.js`.

Settings are under **Preferences > Extensions > Better Chat**. They're kept in your browser, so each device can be set up differently.

## Using the whisper panel

- **Start a whisper:** click someone's name in the chat, use **Whisper** on their character, or press **+** on the panel and pick them from the list.
- **Reply:** type in the panel's box and press Enter. Shift+Enter adds a new line, and Up/Down recall what you've whispered before.
- **Replying to a message:** replying to a whisper from the chat menu replies in that person's tab.
- **Panel size:** drag the panel's top edge to resize it, or press the arrow to shrink it down to just its tabs. Double-click the edge to reset its height.
- **Closing tabs:** close a tab with its ×, or by middle-clicking it. When someone leaves the room their tab is crossed out but keeps its history until you close it.

A few things work differently from the plain game:

- Emotes typed in the panel (`*waves`, `/me waves`) are whispered as text. In the game an emote typed while whispering goes to the whole room.
- Whispers are sent through the game's own functions. Gags, owner rules (including blocked whispering) and other add-ons' hooks apply just as they do to any whisper.
- Whispers in the panel don't appear in the room chat, so a tool that reads or saves the room chat on screen won't include them.

## Quality of Club

Better Chat's resizer and text size started life in [Quality of Club](https://github.com/TheSecretCoder123/QualityOfClub). If Quality of Club is also loaded with its chat resizer switched on, Better Chat leaves the chat width to it. Turn Quality of Club's resizer off to use Better Chat's. The first time Better Chat runs, it copies your Quality of Club split and text size.

## Building

```
pnpm install
pnpm run build
```

The bundle is written to `dist/bundle.js`. Pushes to `main` are built and published to GitHub Pages automatically.

## Licence

MIT. See [LICENSE](LICENSE).
