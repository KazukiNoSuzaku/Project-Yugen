# Yūgen — A Taxonomy of Design

An immersive dark gallery of visual, digital and typographic design: 7 chapters, ~340 entries, ~150 live coded specimens, laid out along a corridor you travel through.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # static site in dist/
```

## Using it
- **Scroll** (or ↑ ↓ / Space, or swipe) to travel through the corridor; **drag** to drift sideways.
- **Click** a work to glide to it and open its page; **← →** step work to work (on a page: previous / next). **Esc** closes.
- The **chapter rail** on the left jumps between the seven pillars.
- **⌘K** or **/** searches. **I** for the Index, **T** for the Timeline.
- Deep links: `/#/glassmorphism` opens a work, `/#/digital` travels to a chapter.

## Adding your own media
1. Put files in `public/media/<node-id>/` (the id appears at the bottom of each panel and in the URL).
2. List them in `src/data/media.ts`:
   ```ts
   export const MEDIA = { 'swiss-style': ['/media/swiss-style/poster-01.jpg'] };
   ```
   The first file replaces the work's image in the gallery and on its page; the rest appear in the page's Media section.

## Editing the taxonomy
Everything lives in `src/data/taxonomy.ts`. Each entry is one `n(id, name, parentId, { … })` call:

| field | meaning |
|---|---|
| `era` | `[start, end]`, `end: null` = ongoing (drives the Timeline) |
| `summary`, `traits`, `aka`, `region`, `tags` | page text and search |
| `palette` | hex swatches (copyable) |
| `links` | cross-links: `influenced_by`, `revival_of`, `reaction_against`, `uses`, `related` |
| `css` | a copyable CSS recipe |
| `face`, `sample` | a Google Font used to render a type specimen automatically |

The corridor is computed, so new entries find their place on the next reload.

## Live specimens
`src/specimens/Specimens.tsx` maps node ids to small components authored at 480×300 (styles in `src/styles/specimens.css`).
Raster techniques (dithering kernels, halftone, riso, noise, Voronoi, pixel sort, Gray–Scott) are real algorithms in `src/specimens/raster.ts`, run on a procedural scene.

## Architecture
- `src/data/graph.ts`: builds the tree, cross-link index and search index.
- `src/gallery/space.ts`: places every work in depth: chapter title, section titles, then works around the corridor walls.
- `src/gallery/camera.ts`: imperative camera (smoothed travel, drift, eased fly-to).
- `src/gallery/Gallery.tsx`: CSS-3D corridor, depth culling and fog, drifting dust, input.
- `src/gallery/Page.tsx`: the editorial page for a work. `Chrome.tsx`: wordmark, views, chapter rail, location, counter.
- `src/components/IndexView.tsx`, `TimelineView.tsx`, `Search.tsx`: the other views.
- `src/styles/theme.css`: the whole visual system (Syne / Geist / Geist Mono on near-black).
