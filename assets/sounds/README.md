# Sounds

These are the game's UI sounds, rendered as files for a future native build.

The web build does not use these files: it synthesizes the same tones live
with Web Audio in `src/ui/sound.ts` (no downloads, nothing to bundle). A
native app has no Web Audio, so these MP3s are the twins of those tones,
ready to bundle and play through the app's audio player instead.

| File        | Plays when                          |
| ----------- | ----------------------------------- |
| `pop.mp3`     | A seed is planted                   |
| `droplet.mp3` | A bed (yours or a friend's) is watered |
| `sprout.mp3`  | A plant pushes to a new stage       |
| `bloom.mp3`   | A flower blooms                     |
| `snip.mp3`    | A bloom is clipped                  |
| `coin.mp3`    | Mara pays you, or you buy something |
| `ui-tap.mp3`  | Buttons and tabs                    |
| `rustle.mp3`  | Weeds are pulled                    |

All of them are synthesized (sine/triangle tones and filtered noise, short
envelopes, kept quiet and rounded on purpose). If a recipe changes in
`src/ui/sound.ts`, these files should be re-rendered to match.
