# Yūgen — A Taxonomy of Design

An infinite-canvas atlas of visual, digital and typographic design: 7 pillars, ~340 entries, ~90 live coded specimens.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # static site in dist/
```

## Using it
- **Scroll / pinch** to zoom, **drag** to pan (with inertia), **double-click** to zoom in.
- **Click** any node to fly to it and open its panel. **← → ↑ ↓** walk siblings / parent / children, **Esc** goes up.
- **⌘K** or **/** searches. **I** for the Index, **T** for the Timeline, **0** for the overview.
- Deep links: `/#/glassmorphism`.

## Adding your own media
1. Put files in `public/media/<node-id>/` (the id appears at the bottom of each panel and in the URL).
2. List them in `src/data/media.ts`:
   ```ts
   export const MEDIA = { 'swiss-style': ['/media/swiss-style/poster-01.jpg'] };
   ```
   The first file becomes the card cover; all of them appear in the panel gallery.

## Editing the taxonomy
Everything lives in `src/data/taxonomy.ts`. Each entry is one `n(id, name, parentId, { … })` call:

| field | meaning |
|---|---|
| `era` | `[start, end]`, `end: null` = ongoing (drives the Timeline) |
| `summary`, `traits`, `aka`, `region`, `tags` | panel text and search |
| `palette` | hex swatches (copyable) |
| `links` | cross-links: `influenced_by`, `revival_of`, `reaction_against`, `uses`, `related` |
| `css` | a copyable CSS recipe |
| `face`, `sample` | a Google Font used to render a type specimen automatically |

The layout is computed, so new nodes find their place on the next reload.

## Live specimens
`src/specimens/Specimens.tsx` maps node ids to small components authored at 480×300 (styles in `src/styles/specimens.css`).
Raster techniques (dithering kernels, halftone, riso, noise, Voronoi, pixel sort, Gray–Scott) are real algorithms in `src/specimens/raster.ts`, run on a procedural scene.

## Architecture
- `src/data/graph.ts`: builds the tree, cross-link index, search index and layout.
- `src/engine/layout.ts`: radial "galaxy" layout + rectangle-collision relaxation.
- `src/engine/camera.ts`: imperative camera, smooth zoom, inertia, van Wijk–Nuij fly-to.
- `src/components/Canvas.tsx`: DOM world transform, semantic-zoom LOD, viewport culling, edge canvas.
- `src/components/Background.tsx`: WebGL nebula field with Bayer-dithered output.
