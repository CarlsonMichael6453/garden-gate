# Placeholder art

Kes and Addison’s paintings are not in this build. Everything here is procedural stand-in art so the game can be played, and so real files can drop in later without a hunt through the code.

Nothing in this folder is their work. The concept doc still says ownership and profit share need a written agreement before real art is added.

## Flowers

`assets/flowers/catalog.json` is the list of flowers: names, seasons, prices, hybrid parents, and the colors the generator uses.

`assets/flowers/<id>.svg` is one file per flower. Each file has four stages, and each stage has a pencil group and a paint group:

- Groups: `stage-seed`, `stage-sprout`, `stage-bud`, `stage-bloom`
- Inside each stage: `<g class="sketch">` and `<g class="paint">`

The game crossfades sketch to paint as a bed is tended. To swap in a finished painting, replace that flower’s SVG and keep those group names and classes. Then run `npm run generate-art` only if you want the procedural versions rebuilt; replacing a file by hand is enough, and `npm run build` will bundle whatever SVG is there.

Regenerate every placeholder with:

```bash
npm run generate-art
```

The generator is `scripts/generate-art.mjs`.

## Props

`assets/props/<id>.svg` are cottage pieces (rug, lamp, chair, and so on). Replace the file with the same name. They are single drawings, not staged.

## Mark

`assets/ui/mark.svg` is the small KoiFlame mark used on the title screen. It is original to this prototype.

## Characters

The gardener, friends, and pets are drawn in code (`src/art/character.ts`) so skin, hair, and clothes can recolor without a pile of image files. When layered character art exists, this is the file to replace. A future drop can live in `assets/characters/` using the same option ids as `src/data/catalog.ts` (skin, hair style, hair color, outfit, hat, apron, boots, accessory, pet).
