# Resonance Counter

**English** | [Português](README.pt-BR.md) | [Español](README.es.md)

**[Open the site](https://gbllgh.github.io/ffr-resonance-counter/)**

Shows how many Resonances you have used in **Final Fantasy Resonance** (Steam) and how many are left for the _Resonance Rapid Fire_ achievement, which asks for 400. The game does not display this number, but it does store it in the save. The site reads the file and shows it.

| 362 of 400                                                           | 397 of 400                                                 | 400 of 400                                                                            |
| -------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| ![Counter at 362, with the top of the crystal empty](img/en/362.png) | ![Counter at 397, with 3 Resonances to go](img/en/397.png) | ![Counter at 400, with the crystal full and the achievement unlocked](img/en/400.png) |

_The three moments come from real saves, up to the achievement unlocking._

- Reads the save in your own browser, without uploading or changing the file.
- Fills a crystal of 400 facets as the total goes up.
- Also shows staggers, which have an achievement for 1,000.
- Available in English, Portuguese and Spanish. It starts in your browser's language, and the PT/EN/ES buttons switch it.

## How to use

1. Open [the site](https://gbllgh.github.io/ffr-resonance-counter/). To use it offline, download the project and open `index.html`.
2. In your file explorer, paste `%LOCALAPPDATA%\FFRS\Steam` and open the folder named after your account number.
3. Drag a `GameSaveData` file onto the page, or click **Open save**. One file at a time. `GameSaveData0.sav` is the autosave.

The number only changes after you save in the game and open the file again.

## Structure

Plain HTML, CSS and JavaScript, with no build step and nothing to install.

| File                | Purpose                                                              |
| ------------------- | -------------------------------------------------------------------- |
| `index.html`        | Page structure                                                       |
| `css/style.css`     | Appearance; colors are variables in `:root`                          |
| `css/vt323.woff2`   | VT323 font, kept in the project, with its license beside it          |
| `js/i18n.js`        | Site texts in Portuguese, English and Spanish                        |
| `js/save-reader.js` | Decrypts the save and extracts the player data                       |
| `js/crystal.js`     | SVG crystal with 400 facets, one per Resonance                       |
| `js/app.js`         | Connects everything to the page: buttons, counter and error messages |

## How the save is read

The `.sav` file has a 32-byte header, followed by an Unreal Engine 5 save (GVAS) encrypted with AES-256-ECB.

| Bytes      | Content                     |
| ---------- | --------------------------- |
| 0 to 3     | `SVHD` signature            |
| 4 to 7     | Container version           |
| 8 to 27    | SHA-1 of the encrypted data |
| 28 to 31   | Zeros                       |
| 32 onwards | Encrypted data              |

1. The reader checks the signature, the size and the SHA-1.
2. It decrypts the data with Web Crypto. Since Web Crypto only offers CBC, the code undoes the XOR between blocks to get the ECB result.
3. It skips properties by their declared size until it finds the `Player` block.
4. It reads the fields below.

| Field             | Meaning                   |
| ----------------- | ------------------------- |
| `finishblowCount` | Resonances used           |
| `breakCount`      | Staggers                  |
| `PlayTime`        | Playtime, in seconds      |
| `SavedDateTime`   | Date and time of the save |

`finishblowCount` was checked in the game in December 2026: it went up by 1 for each saved Resonance, from 375 to 400, when the achievement unlocked.

## Privacy

- The save is read in the user's browser and is not sent to anyone.
- The browser stores only the file name, the total, the staggers, the playtime and the date of the last save opened, plus the chosen language. There are no cookies.
- The site loads nothing from outside. A rule in `index.html` (Content Security Policy) blocks the page's code from sending data.
- Do not publish your `.sav` file.

## Limits

- The site remembers only the last save opened, in that browser's `localStorage`.
- Made for Steam saves. PlayStation and Xbox were not tested.
- A game update may change the save format.

## Credits

This site was only possible thanks to [ffr-save-tracker](https://github.com/zabo-dev/ffr-save-tracker) and [ffr-save-editor](https://github.com/jesus-seijas-sp/ffr-save-editor), which show how to read the game's save. The idea was inspired by [Tablet Shard Finder](https://heydavee.github.io/ffr-shard-finder/).

Fan project, not affiliated with Square Enix.
