# Changelog

## 1.2.2 (December 2026)

### Fixed

- **Arousal haze and vibrator effect fill the whole room panel.** With the chat resizer on, 1.1.5 stretched them only as far as the characters, which left clear strips above and below. They now run from top to bottom, however many people are in the room.

## 1.2.1 (December 2026)

### Changed

- **Bigger character names:** Large, Very Large and Huge are now 1.5, 2 and 3 times the game's size (they were 1.25, 1.5 and 2).
- Long names now grow to fill the space each person really has, so a wider view lets them get bigger. In quiet rooms, where people are drawn full size, names stop at a sensible size.

## 1.2.0 (December 2026)

### Added

- **Character name size:** choose how large the names under people in the room are, from Small to Huge. Handy in busy rooms, where everyone is drawn smaller. Larger names grow upwards so the next row doesn't cover them, and a long name stops growing before it runs into the person next to it. The map view keeps its own name tags. Needs R135.
- **Improve readability (names):** puts a dark outline around names in the room and lightens the ones too dark to read, such as dark red on a dark floor, while keeping their hue. Off by default, and only you see the difference. Needs R135.

## 1.1.5 (December 2026)

### Fixed

- **Arousal haze and vibrator effect cover the whole row.** The game sizes these screen effects from a fixed table that matches its own room layout (with five people, only the middle half of the view). With the chat resizer on, people are drawn larger, so the pink haze only covered their middle. Better Chat now moves both effects to cover the rows it actually draws. Works on R134 and R135.

## 1.1.4 (December 2026)

### Fixed

- **Ready for R135.** R135 changes how the game draws people in the room. With the chat resizer on, Better Chat now draws them the way the running version does, so on R135 arousal meters still show and the room's "hide names and icons" setting is honoured. R134 is unchanged.

## 1.1.3 (December 2026)

### Changed

- Uses the mod SDK the game now loads itself (`bcModSdk`) instead of carrying its own copy, so the download is about 12 KB smaller. Nothing else changes.

## 1.1.2 (December 2026)

### Fixed

- **Themes from other add-ons now reach the whisper panel.** The panel copies the room chat's styles, but add-ons such as Themed link their stylesheets from their own sites, and the browser wouldn't let Better Chat read those. It now fetches a readable copy of each one, so the panel's messages, typing box and borders follow your theme. Switch a theme off and the panel follows that too.
- The panel's tabs, person picker and reply bar use Themed's colours when it's running, and the usual colours when it isn't.

## 1.1.1 (December 2026)

### Changed

- **Easier-to-read whispers:** the game shows whispers in grey italics to set them apart from room chat. Everything in the whisper panel is a whisper, so it now uses the room chat's normal text style instead.

## 1.1.0 (December 2026)

### Added

- **Member numbers on entry and exit:** the room's "entered", "left" and "disconnected" lines now include the member number, for example "(Helia #123456 entered.)". On by default; switch it off under Room messages in the settings.

## 1.0.3 (December 2026)

### Changed

- Uses the game's own helpers instead of copies: `ElementIsScrolledToEnd`, `ElementScrollToEnd`, `ElementCheckVisibility`, `CommonClamp`, `CommonParseInt`, `MainCanvasWidth` and `MainCanvasHeight`. If the game changes how any of these work, Better Chat follows.
- Settings are read when the mod starts rather than as soon as the script loads, so the game's helpers are always in place first.

## 1.0.2 (December 2026)

### Fixed

- **Replying to a beep from the chat opened a whisper tab** when the person was in the same room, so a reply typed there went as a whisper. The beep's reply arrow now works as it does in the game and puts `/beep` in the room's typing box. Beeps are also never moved into the whisper panel, even if another add-on styles them like whispers.
- **The drag bar's line showed through character dialogs** and other screens drawn over the chat. It now hides whenever the chat column isn't on screen.

## 1.0.1 (December 2026)

### Fixed

- Better Chat only leaves the chat width to Quality of Club when QoC's resizer is actually loaded. Quality of Club 1.3.0 no longer has a resizer, and a setting left over from an older QoC could otherwise switch Better Chat's resizer off.

## 1.0.0 (December 2026)

First release.

### Added

- **Whisper panel:** whispers move into a panel under the room chat, with one tab per person, unread counts and a separate typing box. The room chat's typing box is always public.
  - Clicking a name, using Whisper on a character, or pressing + opens that person's tab.
  - Replies to whispers, Up/Down history in the panel, and a resizable or collapsible panel.
  - Emotes typed in the panel stay private.
  - Tabs for people who have left the room are crossed out and keep their history.
- **Resizable chat** with best-fit character rows (moved from Quality of Club 1.2.0).
- **Chat text size** in five steps (moved from Quality of Club 1.2.0). It also applies to the whisper panel.
- Settings screen under Preferences > Extensions.
- Quality of Club's chat resizer takes precedence when it is switched on. Its split and text size are imported on first run.
