# Untitled Cozy Garden Game (KoiFlame Studios)

A working concept for a cozy gardening game from KoiFlame Studios, written from the December 5, 2026 brainstorm. This is a design doc to iterate on, not a locked plan.

The playable prototype in this repo uses the working title **Garden Gate**. Story mode is out.

## Snapshot

| | |
| --- | --- |
| Studio | KoiFlame Studios |
| Working title | Untitled Cozy Garden Game |
| Platform | Mobile first, iPhone and Android |
| Engine | Unity, currently being tested |
| Backend | Supabase, for small async social data |
| Status | Concept, as of December 5, 2026, PT |
| Story mode | Cut for now; parked under Later ideas |

Written from a late-night brainstorm on December 5, 2026, in America/Los_Angeles. Art is meant to come from Kes and Addison, who work with you. Kes paints oil paintings of scenery and flowers. Addison also contributes art; her medium is not specified here.

## Pitch and hook

**The hook.** The world is painted as you tend it, in art only Kes and Addison can make. Friend-only seeds and hybrid flowers give people a reason to invite each other, without punishing anyone who plays alone.

This is a cozy gardening game you open in short, gentle sessions. You plant, water, and weed. As you care for a plot, it fills in from a pencil sketch into a finished painting, brushstroke by brushstroke. Your progress is the art itself, and a finished garden can be saved as a wallpaper.

Each week, a new painting by Kes or Addison becomes a garden you restore the same way. When it is done, it is yours as a wallpaper, and maybe a real print later.

The social heart is the garden gate: friends visit even when you are offline, leave a small gift, and rare flowers spread only between people who know each other. The game stays kind to solo players. Friends are a bonus, never a chore.

## Working title

Keep the placeholder until a title feels right. Three handcrafted options from this pass:

| Title | Why it fits |
| --- | --- |
| Brush & Bloom | Short, and it names both the painting hook and the garden. |
| The Garden Gate | Names the social heart, and the place you come home to. |
| First Brushstroke | The garden starts as a sketch and becomes a painting. |

## Gardens and flowers

The daily loop is simple: plant, water, weed, and watch a plot turn from a sketch into a finished painting. There are no energy timers and no pay-to-wait. Plants do not die if you have no friends visiting.

- A seasonal flower journal, or collection, of every flower and hybrid, each with a small painting by Kes or Addison.
- Rare hybrid flowers from cross-pollinating a friend's seed with yours, with exclusive art neither garden had alone.
- The garden follows your real local season and weather, so some flowers bloom only in spring, or after rain.
- A tiny market where you sell extra flowers to villagers for coins, spent on seeds and furniture.

Hybrids are the quiet reason to invite friends: that pink flower in the corner is from Kes, and that one is from someone else you know. Seeds only spread between friends, so a garden becomes a living record of your people.

## Friends and the garden gate

Friends are added by code or from contacts. Strangers are off by default. Every garden has a gate, and that is how visits work, online or off.

### Offline visits

Friends can stop by anytime, even when you are away. Each visit, they get one small gift action per day:

- Water one thing that is wilting.
- Plant a seed from their own garden, which can grow into something you cannot get in yours.
- Leave a note on the gate, from a list of friendly preset lines plus an emoji.
- Hang a little trinket, such as a wind chime or lantern, that stays as a reminder they came by.

When you come back, a homecoming recap shows what changed while you were gone, such as who watered your roses, with a small brush-painted animation of their character. It should feel like coming home to a note on the fridge.

### Online visits

Keep this gentle, not like a full multiplayer game.

- Knock on the gate. If they are on, they get a knock and can wave you in. You both see each other's characters in the same garden.
- Garden side by side. Water, pull weeds, or plant together. Anything done together grows a little faster or blooms prettier. Cooperating is the reward.
- Sit on the bench. Watch the painted scenery change with the time of day, and chat with preset phrases and emotes. No grind, just a hangout.
- Trade face to face. Swap seeds, cuttings, or decorations directly instead of leaving them on the gate.

## Notes and emotes

Notes and chat use preset safe phrases and emotes only. No free text. That keeps the tone warm and shuts down toxicity before it starts. The list can be large and seasonal, but players pick from it rather than typing their own lines.

## The cottage

The cottage is a place to decorate and organize your home. Story mode is cut for now, so the cottage does not need a mystery or a trail of clues. It is a cozy interior you make your own, with rooms to tidy and furnish, paid and free decor included.

## Avatar editor

Players should be able to make a character that feels like theirs, with a wide set of options from the start and more in cosmetic packs later.

| Category | What it covers |
| --- | --- |
| Body and face | Shape, features, and expression range for a small, readable character. |
| Skin tones | A full, inclusive range. |
| Hair | Cuts, colors, and a few decorative styles. |
| Outfits | Everyday clothes, plus sets that fit the cottage and the garden. |
| Gardening gear | Hats, gloves, aprons, and boots. |
| Accessories | Glasses, jewelry, bags, and small wearable extras. |
| Tool skins | Cosmetic looks for the watering can, trowel, basket, and similar tools. No gameplay advantage. |
| Pets and companions | Optional garden companions that wander or sit with you on the bench. |
| Seasonal sets | Outfits and gear that follow real-world seasons. |
| Artist collections | Signature sets painted or designed with Kes or Addison, sold as paid packs with a planned revenue share. |

## Monetization

Free to play, with the money coming from cosmetics, not power. Nothing in the shop should make plants grow faster, skip waits, or gate flowers you need in order to play. There are no energy timers and no pay-to-wait.

| Item | What it is | Fair-play note |
| --- | --- | --- |
| Cosmetic packs | Bundles of outfits, decor, or gear. | Looks only. |
| Avatar outfits | Individual or themed clothing sets. | Looks only. |
| Painting sets | New weekly or collectible gardens painted by Kes or Addison. | Plan a revenue share with the artists. |
| Artist collections | Signature avatar, decor, or flower looks from Kes or Addison. | Same revenue-share plan as painting sets. |
| Seasonal pass | A time-limited track of cosmetics. | Cosmetics only, never power or exclusive gameplay flowers. |
| Decor bundles | Cottage and garden furniture sets. | Looks only. |
| Premium seed looks | Cosmetic variants of seeds or hybrids. | A different look, not a stronger plant or a locked species. |
| Real prints, later | Optional physical prints of finished gardens. | A merch idea, not required for launch. |

Do not use loot boxes or gacha. They need extra app-store disclosures and carry regulation risk, and they would fight the cozy tone. At each launch, plan Apple offer codes and Google promo codes so you can gift or promote packs cleanly.

## Tech notes

- Mobile first, for iPhone and Android.
- Engine: Unity, which is currently being tested, not treated as locked forever.
- Social play is asynchronous first: small bits of visit, gift, note, and seed data on a server. The existing Supabase setup can handle that, and it is a realistic first multiplayer step.
- Online visits can come after the offline gate is solid. There is no real-time voice, and no large lag-sensitive multiplayer in the first version.

## Similar games and gaps

Pieces of this exist, but not all together in one game, as of this brainstorm. Still do a fresh market check before locking the concept, in case something new has appeared.

| Game | What is close | What is different |
| --- | --- | --- |
| Animal Crossing | Visiting friends' islands, real-time seasons. | Visits are mostly live, and it is on Nintendo, not phones. |
| Cozy Grove | Hand-drawn art, a little to do each day, a world that fills with color. | Closest to painted-as-you-go, but the art style is its own. |
| Chicory: A Colorful Tale | Painting a world that has lost its color. | An adventure game, not gardening. |
| Unpacking and Botany Manor | A story told through objects and gardens, with little or no dialogue. | Solo games with no social side. Story mode is also cut here for now. |
| Kind Words | Strangers send each other kind letters. | Proves the leave-a-note feeling works. This game keeps notes to friends, on presets only. |
| Viridi | A small pot of succulents that grows in real time, checked daily. | Simple and beloved, but not a full garden, and not social in this way. |

The open gaps, and the parts that are hard to copy, are real oil paintings as the world itself, seeds that only spread between friends, and rare hybrid flowers from mixing gardens.

## Open questions and next steps

**Before any art goes into a build.** The split and who owns the art is not settled. Get a written agreement with Kes and Addison on ownership and profit share first.

Status of follow-ups, as of December 5, 2026, PT:

- [ ] Written agreement with Kes and Addison on art ownership and profit split (not settled)
- [ ] Art style test: one plot, from pencil sketch to a finished painting
- [ ] Fresh market check for similar games
- [ ] Title pick (placeholder in use)
- [ ] MVP scope locked (a small scope is suggested below)
- [ ] Launch promo codes planned, Apple offer codes and Google promo codes

Suggested MVP, small on purpose: one garden, about 20 flowers, offline gate visits, and a basic avatar editor. Online visits, hybrids, weekly painting gardens, the cottage, and the market can follow once that core feels good.

1. **Get the art agreement in writing.** Ownership, profit split, and how painting sets and artist collections are sold.
2. **Run an art style test.** One plot that starts as a sketch and fills in, brushstroke by brushstroke, into a finished painting.
3. **Do a fresh market check.** Confirm the gaps still hold before the concept is locked.
4. **Lock a small MVP.** One garden, about 20 flowers, offline gate visits, and a basic avatar.
5. **Pick a title when it feels right.** The three options above are a starting point, not a vote.

## Later ideas

Parked on purpose, not in the current plan:

- Story mode in the cottage: uncovering a life through objects you find while tidying, with no dialogue dumps. Some items could unlock garden extras.
- A cozy false-assumption twist, in the same family as Heir, if a story ever comes back. Not scoped.
- Physical prints of finished weekly paintings or gardens, as optional merch.
- Online visits, hybrids, weekly paintings, and the market, if they are not in the first MVP.

The web prototype that ships with this repo is wider than that smallest MVP on purpose: it includes the market, cottage, hybrids, and a cosmetic shop stub, and it leaves story mode out. Online side-by-side visits and weekly paintings are still later.
