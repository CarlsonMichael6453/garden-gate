# Garden Gate

A mobile-web prototype of a cozy gardening game by **KoiFlame Studios**. You plant, water, and weed. Beds start as pencil sketches and fill in like a small oil painting. Friends are a bonus, never a chore. Story mode is not in this build.

**Play it:** [https://carlsonmichael6453.github.io/garden-gate/](https://carlsonmichael6453.github.io/garden-gate/)

That address is the GitHub Pages URL for this repo. The site is built on every push to `main` by `.github/workflows/pages.yml`. Turning the site on is a repository setting this automation cannot change. If the link is not up yet, open [Settings → Pages](https://github.com/CarlsonMichael6453/garden-gate/settings/pages), set **Source** to **GitHub Actions**, and re-run the latest **Deploy GitHub Pages** workflow. After that, pushes to `main` publish on their own.

On an iPhone, open the link in Safari, then Share → Add to Home Screen. It is a portrait page with a manifest and icon, so it can open like a little app. Progress stays in local storage on that device.

## What's in this prototype

- Title screen with the KoiFlame mark.
- One garden of nine beds. Plant, water, pull weeds, clip blooms. Plants do not die. There is no energy timer.
- About 20 flowers you can buy, plus three friend-only seeds and six hybrids. A journal tracks what you've grown or only seen.
- Growth is sped up so a bed can bloom in about a minute if you keep watering. A later build can use real hours. Weeds can show up after the first bloom. They pause the bed; they never kill it.
- Coins from selling clipped flowers to Mara at the market. Spend them on seeds, cottage decor, and gate trinkets. In-season flowers pay a little extra. The season follows the phone's calendar.
- The garden gate: three mock friends (Kes, Wren, Milo). Visit to water, gift a seed, leave a preset note and emote, or hang a trinket. One kindness per friend per local day.
- If you leave for about a minute and come back, a homecoming recap shows who stopped by. They might water, plant their signature seed, leave a note, or hang a trinket.
- A friend's seed grown next to one of yours can open a hybrid once both have bloomed.
- A cottage you can furnish. No story.
- An avatar editor: skin, hair style and color, outfit, hat, apron or gloves, boots, accessory, and a pet. The character stands in the garden.
- A shop of cosmetic packs priced in petal tokens. The tokens are fake. There are no real payments and no loot boxes. Packs list their contents up front, and nothing in the shop makes a plant grow faster.
- The sky follows the time of day on the phone.

Placeholder art is procedural SVG, not work by Kes or Addison. See [assets/README.md](assets/README.md) for how to swap paintings in. The design notes are in [docs/CONCEPT.md](docs/CONCEPT.md).

## Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173/garden-gate/](http://localhost:5173/garden-gate/). The `/garden-gate/` base is the same path GitHub Pages uses, so asset links match production.

```bash
npm run build
npm run preview
```

Preview is at [http://localhost:4173/garden-gate/](http://localhost:4173/garden-gate/).

`npm run generate-art` rebuilds the placeholder flower and prop SVGs from `assets/flowers/catalog.json`.

## How saving and friends work

The save is `localStorage` key `koiflame.garden-gate.v1`.

Friends are local mocks behind `src/social/provider.ts` (`SocialProvider`). A later Supabase client can implement the same visit actions. A reasonable first table is `visit_events` with the garden owner, the visitor, the action (`water`, `gift-seed`, `note`, `trinket`), a small JSON payload, the local day, and a timestamp. Homecoming is "apply the visits I have not shown yet." Notes stay on a preset list. No free text.

## Next steps

- Written agreement with Kes and Addison on art ownership and profit share, before any real painting goes in.
- Replace placeholder SVGs one flower at a time and check the sketch-to-paint crossfade on a phone.
- Slow growth down from the prototype minute to real hours, and decide how weather joins the season rule.
- Swap `createSocial()` for Supabase when a project URL and key exist. Online side-by-side visits stay later: knock, wave in, garden together, sit on the bench.
- Weekly painting gardens, wallpaper export, and real cosmetic purchases (Apple offer codes and Google promo codes, still no loot boxes).
- Pick a final title. Garden Gate, Brush & Bloom, and First Brushstroke are the ones from the concept doc.
