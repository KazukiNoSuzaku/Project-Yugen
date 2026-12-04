import type { RawNode } from './types';

/**
 * The Yūgen taxonomy. One primary parent per node (sets canvas position),
 * plus cross-links via `links`. Add nodes freely — layout is computed.
 */
export const NODES: RawNode[] = [];
const n = (id: string, name: string, parent: string | null, o: Partial<RawNode> = {}) =>
  NODES.push({ id, name, parent, ...o });

// ───────────────────────────────────────────── ROOT
n('yugen', 'Taxonomy of Design', null, {
  summary:
    'An atlas of visual, digital and typographic design — movements, aesthetics, techniques and letterforms, mapped as one navigable field.',
});

// ───────────────────────────────────────────── I. HISTORICAL MOVEMENTS
n('historical', 'Historical Movements', 'yugen', {
  era: [1850, 1995],
  summary: 'Print-era graphic design, from ornamental Victorian excess through Modernism to the Postmodern rupture.',
});

n('pre-modern', 'Pre-Modern & Ornamental', 'historical', { era: [1837, 1914], summary: 'Decoration as virtue: the century before the grid.' });
n('victorian', 'Victorian Ornament', 'pre-modern', {
  era: [1837, 1901],
  summary: 'Maximal, eclectic commercial printing — every surface filled with borders, flourishes and a dozen typefaces at once.',
  traits: ['Many typefaces per layout', 'Ornamental borders & cartouches', 'Centered, symmetrical stacks', 'Engraved illustration'],
  palette: ['#2b1d14', '#8c2f1b', '#c9a55c', '#efe3c8', '#2f4a3a'],
  fonts: ['Fat Face', 'Tuscan', 'Clarendon', 'Wood type'],
  tags: ['ornate', 'antique', 'eclectic'],
});
n('chromolithography', 'Chromolithography', 'victorian', { era: [1837, 1900], summary: 'Multi-stone colour lithography that made rich colour printing commercial — trade cards, labels, posters.', palette: ['#b8432f', '#e2b956', '#3d6b73', '#f3e6cf'] });
n('wood-type-posters', 'Wood Type Posters', 'victorian', { era: [1830, 1900], summary: 'Letterpress playbills set in huge wood display type, mixing condensed, extended and ornamented faces line by line.', links: [['uses', 'letterpress']], palette: ['#1b1b1b', '#c0392b', '#f1e6cf'] });
n('arts-and-crafts', 'Arts & Crafts', 'pre-modern', {
  era: [1880, 1920],
  summary: 'A reaction against industrial ugliness; hand-craft, medieval inspiration and the revival of fine book printing.',
  traits: ['Dense botanical borders', 'Heavy roman & gothic types', 'Woodcut illustration', 'Book as total artwork'],
  palette: ['#3b4a2f', '#7a2e20', '#c7a96b', '#efe6d0'],
  links: [['reaction_against', 'victorian']],
});
n('private-press', 'Private Press', 'arts-and-crafts', { era: [1890, 1930], summary: 'Small presses printing hand-set books on handmade paper with revived Venetian types.', links: [['uses', 'humanist-serif']] });
n('art-nouveau', 'Art Nouveau', 'pre-modern', {
  era: [1890, 1914],
  aka: ['Jugendstil', 'Modern Style', 'Stile Liberty'],
  summary: 'Organic whiplash curves, botanical motifs and flowing hand-drawn lettering unified across posters, architecture and objects.',
  traits: ['Whiplash curves', 'Botanical & feminine motifs', 'Hand-drawn integrated lettering', 'Flat colour with strong contour'],
  palette: ['#3e5641', '#c9a227', '#d98c6c', '#f2e8cf', '#6b4e71'],
  tags: ['organic', 'ornate', 'floral'],
});
n('jugendstil', 'Jugendstil', 'art-nouveau', { era: [1896, 1914], region: 'Germany', summary: 'The German branch — more geometric and graphic, named after the magazine that championed it.' });
n('vienna-secession', 'Vienna Secession', 'art-nouveau', { era: [1897, 1910], region: 'Austria', summary: 'Square grids, gold leaf and rigorous geometric ornament; a bridge toward Modernism.', palette: ['#111111', '#c8a548', '#f2eee3'] });
n('glasgow-style', 'Glasgow Style', 'art-nouveau', { era: [1890, 1910], region: 'Scotland', summary: 'Elongated verticals, stylised roses and restrained palettes.' });
n('belle-epoque-posters', 'Belle Époque Posters', 'art-nouveau', { era: [1880, 1914], region: 'France', summary: 'Lithographic street posters with halo-framed figures and decorative lettering advertising cafés, cycles and cabarets.' });

n('early-modernism', 'Early Modernism', 'historical', { era: [1909, 1940], summary: 'The avant-gardes tear up the page: speed, revolution, abstraction, function.' });
n('futurism', 'Futurism', 'early-modernism', {
  era: [1909, 1930],
  region: 'Italy',
  summary: 'Typography as speed and noise: words exploded across the page, onomatopoeia, diagonals and mixed sizes.',
  traits: ['Dynamic diagonals', 'Onomatopoeic type', 'Violent size contrast', 'Machine worship'],
  palette: ['#111111', '#e63022', '#f2e9d8'],
});
n('parole-in-liberta', 'Parole in Libertà', 'futurism', { era: [1912, 1925], aka: ['Words in Freedom'], summary: 'Free-form typographic poems breaking syntax and line, letters scattered to perform sound.', links: [['related', 'expressive-type']] });
n('dada', 'Dada', 'early-modernism', {
  era: [1916, 1924],
  summary: 'Anti-art absurdism: chance, collage, mismatched type and the found printed scrap.',
  traits: ['Random type mixing', 'Photomontage', 'Nonsense & chance', 'Found ephemera'],
  palette: ['#1a1a1a', '#d23c2a', '#efe7d6'],
  links: [['uses', 'photomontage'], ['uses', 'collage']],
});
n('constructivism', 'Constructivism', 'early-modernism', {
  era: [1917, 1935],
  region: 'Soviet Union',
  summary: 'Art in service of the revolution: red/black geometry, diagonal axes, photomontage and bold sans lettering.',
  traits: ['Red, black & paper white', 'Dynamic 45° diagonals', 'Photomontage', 'Heavy sans & bars', 'Circles and arrows'],
  palette: ['#c8102e', '#111111', '#efe6d2', '#7a6a55'],
  fonts: ['Grotesque', 'Hand-drawn sans'],
  links: [['uses', 'photomontage'], ['influenced_by', 'futurism']],
  tags: ['propaganda', 'bold', 'geometric'],
});
n('agitprop', 'Agitprop', 'constructivism', { era: [1918, 1932], summary: 'Agitation-propaganda posters, trains and kiosks — maximum legibility, maximum urgency.' });
n('de-stijl', 'De Stijl', 'early-modernism', {
  era: [1917, 1931],
  region: 'Netherlands',
  aka: ['Neoplasticism'],
  summary: 'Pure abstraction reduced to horizontal & vertical lines and the three primaries plus black, white and grey.',
  traits: ['Orthogonal black lines', 'Primary colour fields', 'Asymmetric balance', 'Rectilinear letterforms'],
  palette: ['#d62828', '#1d4e9e', '#f6c90e', '#111111', '#f4f1ea'],
  tags: ['geometric', 'primary', 'grid'],
});
n('bauhaus', 'Bauhaus', 'early-modernism', {
  era: [1919, 1933],
  region: 'Germany',
  summary: 'The school that fused art, craft and industry: primary geometry, sans-serif lowercase type and function-first layout.',
  traits: ['Circle / square / triangle', 'Primary colours', 'Sans-serif, often lowercase', 'Asymmetric layout with bars & rules', 'Photography over illustration'],
  palette: ['#e63b2e', '#f4c430', '#1d3c8f', '#111111', '#ede6d6'],
  fonts: ['Geometric sans', 'Universal-style alphabets'],
  links: [['influenced_by', 'de-stijl'], ['influenced_by', 'constructivism']],
  tags: ['geometric', 'functional', 'primary'],
});
n('new-typography', 'New Typography', 'bauhaus', {
  era: [1925, 1940],
  aka: ['Neue Typographie'],
  summary: 'A manifesto for asymmetric, sans-serif, standardised typography — the grammar later systematised by Swiss Style.',
  links: [['related', 'asymmetric-balance']],
});
n('art-deco', 'Art Deco', 'early-modernism', {
  era: [1920, 1940],
  summary: 'Luxury meets the machine age: sunbursts, stepped geometry, chrome, and tall, high-contrast display letters.',
  traits: ['Sunbursts & chevrons', 'Stepped symmetry', 'Gold, black & jade', 'Geometric display type', 'Streamlined speed lines'],
  palette: ['#0f1c2e', '#c9a14a', '#1f6f5f', '#efe4cc', '#111111'],
  fonts: ['Deco display', 'Geometric sans'],
  tags: ['luxury', 'geometric', 'glamour'],
});
n('streamline-moderne', 'Streamline Moderne', 'art-deco', { era: [1930, 1945], summary: 'Late Deco: aerodynamic curves, horizontal speed lines and polished chrome.' });
n('deco-travel-posters', 'Deco Travel Posters', 'art-deco', { era: [1925, 1940], summary: 'Liners, locomotives and resorts rendered in airbrushed flat planes and monumental perspective.' });
n('plakatstil', 'Plakatstil', 'early-modernism', {
  era: [1905, 1920],
  aka: ['Sachplakat', 'Object poster'],
  summary: 'The object poster: one product, one flat colour field, one bold wordmark — radical simplicity for its time.',
  palette: ['#c0392b', '#111111', '#f1c40f', '#efe6d0'],
});

n('mid-century', 'Mid-Century Modernism', 'historical', { era: [1940, 1975], summary: 'Modernism goes corporate, systematic and global.' });
n('swiss-style', 'Swiss Style', 'mid-century', {
  era: [1950, 1975],
  aka: ['International Typographic Style'],
  summary: 'Objective, grid-based design: flush-left neo-grotesque type, mathematical grids, photography and lots of white space.',
  traits: ['Modular grid', 'Flush-left, ragged-right', 'Neo-grotesque sans', 'Asymmetric composition', 'Objective photography'],
  palette: ['#e30613', '#111111', '#ffffff', '#d9d9d9'],
  fonts: ['Neo-grotesque', 'Grotesque'],
  links: [['influenced_by', 'new-typography'], ['uses', 'modular-grid']],
  tags: ['grid', 'minimal', 'objective', 'clean'],
});
n('basel-school', 'Basel School', 'swiss-style', { era: [1950, 1990], summary: 'The more experimental Basel strand — texture, layering and form studies that seeded New Wave.' });
n('zurich-school', 'Zurich School', 'swiss-style', { era: [1950, 1975], summary: 'The rigorous Zurich strand — strict grids, concrete art and systematic clarity.' });
n('american-modernism', 'American Modernism', 'mid-century', {
  era: [1940, 1975],
  summary: 'European modernism meets American advertising: wit, visual puns, playful collage and the birth of corporate identity.',
  palette: ['#1f3a93', '#e74c3c', '#f1c40f', '#f5f1e6'],
});
n('corporate-identity', 'Corporate Identity', 'american-modernism', { era: [1955, 1985], summary: 'Reduced logotypes and exhaustive standards manuals turning companies into coherent visual systems.' });
n('mid-century-illustration', 'Mid-Century Illustration', 'mid-century', {
  era: [1945, 1965],
  summary: 'Flat textured shapes, offset colour, wonky lines and boomerang optimism in ads, books and animation.',
  palette: ['#e07a3f', '#2a9d8f', '#e9c46a', '#264653', '#f4ecd8'],
});
n('atomic-age', 'Atomic Age', 'mid-century-illustration', { era: [1945, 1965], summary: 'Starbursts, orbiting atoms, boomerangs and amoeba shapes celebrating the space and atomic era.', links: [['related', 'atompunk']] });
n('googie', 'Googie', 'mid-century-illustration', { era: [1950, 1965], summary: 'Roadside futurism: cantilevered signs, neon, starbursts and upswept rooflines.' });
n('polish-poster-school', 'Polish Poster School', 'mid-century', {
  era: [1950, 1980],
  region: 'Poland',
  summary: 'Painterly, surreal, hand-lettered film and theatre posters — metaphor over literal depiction.',
  palette: ['#c1121f', '#111111', '#fdf0d5', '#003049'],
});
n('push-pin', 'Push Pin Eclecticism', 'mid-century', { era: [1954, 1980], summary: 'A playful counter to Swiss rigour, reviving Victorian, Art Nouveau and Deco lettering with psychedelic colour.', links: [['reaction_against', 'swiss-style']] });
n('op-art', 'Op Art', 'mid-century', {
  era: [1960, 1975],
  summary: 'Optical illusions built from precise black-and-white patterns that vibrate, bulge and move.',
  traits: ['High-contrast patterns', 'Moiré & vibration', 'Geometric distortion'],
  palette: ['#111111', '#ffffff'],
  tags: ['illusion', 'monochrome', 'pattern'],
});
n('pop-art', 'Pop Art', 'mid-century', {
  era: [1955, 1975],
  summary: 'Mass culture as subject: comic panels, Ben-Day dots, screen-printed celebrities and supermarket packaging.',
  palette: ['#ffde00', '#e4002b', '#0066cc', '#111111', '#ffffff'],
  links: [['uses', 'ben-day-dots'], ['uses', 'screen-print']],
  tags: ['comic', 'bold', 'loud'],
});
n('psychedelic', 'Psychedelic', 'mid-century', {
  era: [1965, 1972],
  summary: 'Concert posters with vibrating complementary colours and lettering melted to fill every shape.',
  traits: ['Clashing complementaries', 'Letterforms warped to fill space', 'Art Nouveau revival', 'Op-art vibration'],
  palette: ['#ff006e', '#fb5607', '#ffbe0b', '#8338ec', '#3a86ff'],
  links: [['revival_of', 'art-nouveau'], ['influenced_by', 'op-art']],
  tags: ['trippy', 'loud', 'organic'],
});

n('postmodernism', 'Postmodernism', 'historical', { era: [1970, 1998], summary: 'The grid breaks: rule-breaking, layering, irony and the arrival of the computer.' });
n('swiss-punk', 'New Wave', 'postmodernism', {
  era: [1970, 1990],
  aka: ['Swiss Punk'],
  summary: 'Rebellion from inside the Swiss tradition: wide letterspacing, stepped and layered type, halftone textures, rule-breaking grids.',
  palette: ['#111111', '#ff4b2b', '#2b59ff', '#f6f0e4'],
  links: [['reaction_against', 'swiss-style'], ['influenced_by', 'basel-school']],
});
n('memphis', 'Memphis', 'postmodernism', {
  era: [1981, 1988],
  summary: 'Postmodern furniture and graphics: squiggles, terrazzo, clashing pastels and primaries, laminate patterns and toy-like geometry.',
  traits: ['Squiggles & zigzags', 'Terrazzo / confetti patterns', 'Clashing pastels', 'Black-and-white grids', 'Toy geometry'],
  palette: ['#ff6b9a', '#00b2ca', '#ffd23f', '#3a3a3a', '#f7f3e9', '#7c4dff'],
  tags: ['playful', 'pattern', '80s'],
});
n('punk-diy', 'Punk / DIY', 'postmodernism', {
  era: [1976, 1985],
  summary: 'Cut, paste, photocopy: ransom-note lettering, torn paper and high-contrast xerox in zines and record sleeves.',
  traits: ['Ransom-note type', 'Xerox contrast', 'Torn & taped collage', 'Handwritten annotation'],
  palette: ['#111111', '#f2f2f2', '#ff2a6d', '#f5e663'],
  links: [['uses', 'photocopy'], ['uses', 'collage'], ['influenced_by', 'dada']],
  tags: ['raw', 'rebellious', 'collage'],
});
n('zine-xerox', 'Zine Xerox', 'punk-diy', { era: [1976, 2000], summary: 'Self-published zines whose look comes from the photocopier itself — crushed blacks, toner noise, skewed pages.' });
n('ransom-note', 'Ransom Note', 'punk-diy', { era: [1976, 1985], summary: 'Headlines assembled letter by letter from clipped magazines.' });
n('deconstructivism', 'Deconstructivism', 'postmodernism', {
  era: [1985, 1998],
  summary: 'Theory-driven layering: overlapping texts, fragmented hierarchy and layouts demanding to be read rather than scanned.',
  links: [['related', 'deconstructed-layout']],
});
n('cranbrook', 'Cranbrook', 'deconstructivism', { era: [1985, 1995], summary: 'Academic experimental work treating the page as a field of competing texts and images.' });
n('digital-grunge', 'Digital Grunge', 'postmodernism', {
  era: [1990, 1998],
  summary: 'Early Mac-era experimentation: distressed fonts, illegible layering and magazine spreads designed as noise.',
  palette: ['#1b1b1b', '#6b705c', '#a5a58d', '#ddbea9'],
  links: [['uses', 'distressed-type']],
});

n('regional', 'Vernacular & Regional', 'historical', { summary: 'Living traditions outside the Euro-American canon — hand-painted, local, unmistakable.' });
n('showa-retro', 'Shōwa Retro', 'regional', { era: [1926, 1989], region: 'Japan', summary: 'Nostalgic Japanese commercial graphics — muted pastel print, cute mascots, enamel signs and mixed kana typography.', palette: ['#e76f51', '#f4a261', '#2a9d8f', '#f1e3c3'] });
n('city-pop', 'City Pop Graphics', 'regional', { era: [1978, 1990], region: 'Japan', summary: 'Airbrushed resort sunsets, pools and glossy cityscapes from the bubble-era record sleeves.', palette: ['#ff8fab', '#4cc9f0', '#fcd5ce', '#3a0ca3'], links: [['related', 'vaporwave']] });
n('eastern-bloc', 'Eastern Bloc Modernism', 'regional', { era: [1950, 1990], summary: 'State-commissioned modernist packaging, signage and posters — limited inks, sharp geometry.' });
n('bollywood-posters', 'Hand-Painted Film Posters', 'regional', { era: [1950, 1995], region: 'South Asia', summary: 'Painted cinema hoardings with saturated faces, dramatic montage and hand-lettered titles.', palette: ['#d00000', '#ffba08', '#3f88c5', '#032b43'] });
n('truck-art', 'Truck Art', 'regional', { era: [1950, null], region: 'South Asia', summary: 'Vehicles transformed into rolling shrines of mirror-work, floral borders, calligraphy and poetry.', palette: ['#e63946', '#ffb703', '#219ebc', '#06d6a0', '#ffffff'] });
n('rotulacion', 'Rotulación', 'regional', { era: [1940, null], region: 'Mexico', summary: 'Hand-painted shop signage: shaded letters, bright flats and illustrated products on street walls.' });
n('ghanaian-posters', 'Ghanaian Movie Posters', 'regional', { era: [1985, 2000], region: 'Ghana', summary: 'Oil-painted flour-sack posters re-imagining films with wild, invented imagery.' });
n('brazilian-concretism', 'Concrete Poetry', 'regional', { era: [1950, 1965], region: 'Brazil', summary: 'Poems as visual structure — words arranged spatially, the page as composition.', links: [['related', 'type-as-image']] });

// ───────────────────────────────────────────── II. DIGITAL INTERFACE
n('digital', 'Digital Interface', 'yugen', {
  era: [1973, null],
  summary: 'The aesthetics of screens: from phosphor terminals to spatial glass.',
});

n('early-computing', 'Early Computing', 'digital', { era: [1970, 1998], summary: 'When resolution and colour depth were the medium.' });
n('terminal-crt', 'Terminal / CRT', 'early-computing', {
  era: [1970, 1990],
  summary: 'Text-mode interfaces glowing on phosphor tubes — monospaced, blinking, scanlined.',
  traits: ['Monospace text grid', 'Phosphor glow & bloom', 'Scanlines', 'Blinking block cursor'],
  palette: ['#000000', '#33ff66', '#0b3d1a', '#ffb000'],
  fonts: ['Bitmap mono'],
  links: [['uses', 'crt-emulation']],
  css: `.crt {\n  background: #020702;\n  color: #33ff66;\n  font-family: 'VT323', monospace;\n  text-shadow: 0 0 4px #33ff66aa, 0 0 12px #33ff6644;\n}\n.crt::after { /* scanlines */\n  content: ''; position: absolute; inset: 0;\n  background: repeating-linear-gradient(0deg, #0006 0 1px, transparent 1px 3px);\n  pointer-events: none;\n}`,
  tags: ['retro', 'hacker', 'green'],
});
n('phosphor-green', 'Phosphor Green', 'terminal-crt', { era: [1970, 1990], summary: 'P1 green phosphor — the default colour of computing for a decade.', palette: ['#000000', '#33ff66'] });
n('amber-mono', 'Amber Monochrome', 'terminal-crt', { era: [1980, 1990], summary: 'Amber phosphor monitors, marketed as easier on the eyes.', palette: ['#000000', '#ffb000'] });
n('one-bit-gui', '1-bit GUI', 'early-computing', {
  era: [1984, 1991],
  summary: 'The first mass-market GUIs: pure black and white pixels, dithered desktops, striped title bars and bitmap system fonts.',
  traits: ['Black & white only', 'Dither patterns for grey', 'Striped title bars', 'Bitmap fonts', 'Pixel-precise icons'],
  palette: ['#000000', '#ffffff'],
  links: [['uses', 'threshold-1bit'], ['uses', 'ordered-dither']],
  tags: ['monochrome', 'pixel', 'retro'],
});
n('eight-bit', '8 & 16-bit', 'early-computing', {
  era: [1977, 1995],
  summary: 'Home computer and console interfaces constrained to fixed palettes and tile-based graphics.',
  links: [['uses', 'pixel-art'], ['uses', 'palette-constrained']],
  palette: ['#000000', '#55ffff', '#ff55ff', '#ffffff'],
});
n('cga-ega', 'CGA / EGA Palettes', 'eight-bit', { era: [1981, 1990], summary: 'The infamous 4-colour CGA modes and the 16-colour EGA set that defined early PC games.', palette: ['#000000', '#55ffff', '#ff55ff', '#ffffff'] });
n('chiseled-gui', 'Classic Chiseled GUI', 'early-computing', {
  era: [1990, 2001],
  summary: 'Grey chrome with 3D bevels: light top-left edges, dark bottom-right, navy gradient title bars and teal desktops.',
  traits: ['#C0C0C0 surfaces', 'Two-tone bevels', 'Navy title bars', 'Pixel fonts at 8–11px'],
  palette: ['#c0c0c0', '#008080', '#000080', '#ffffff', '#808080'],
  links: [['uses', 'bevel-emboss']],
  css: `.win {\n  background: #c0c0c0;\n  border: 2px solid;\n  border-color: #fff #404040 #404040 #fff;\n  box-shadow: inset -1px -1px #808080, inset 1px 1px #dfdfdf;\n}\n.win .title { background: linear-gradient(90deg, #000080, #1084d0); color: #fff; }`,
  tags: ['retro', '90s', 'grey'],
});

n('early-web', 'Early Web', 'digital', { era: [1994, 2004], summary: 'Amateur, exuberant, made in Notepad.' });
n('web-1', 'Web 1.0 Vernacular', 'early-web', {
  era: [1994, 2001],
  summary: 'Personal homepages built by hand: tiled backgrounds, animated GIFs, hit counters, marquees and blue underlined links.',
  traits: ['Tiled backgrounds', 'Animated GIFs', 'Centered Times New Roman', 'Hit counters & guestbooks', 'Under-construction signs'],
  palette: ['#0000ee', '#551a8b', '#ffff00', '#00ff00', '#000000', '#c0c0c0'],
  tags: ['amateur', 'nostalgic', 'chaotic'],
});
n('geocities', 'GeoCities Homepage', 'web-1', { era: [1995, 2009], summary: 'Neighbourhood-based personal pages: glitter text, MIDI music and webring badges.' });
n('marquee-blink', 'Marquee & Blink', 'web-1', { era: [1995, 2000], summary: 'The proprietary tags that scrolled and flashed text — motion design, the hard way.' });
n('portal-tables', 'Portal & Table Layouts', 'early-web', { era: [1996, 2004], summary: 'Dense multi-column portals built from nested tables and spacer GIFs.' });
n('flash-era', 'Flash Era', 'early-web', {
  era: [1998, 2010],
  summary: 'Plugin-powered experimental sites: splash intros, preloaders, sound, tiny pixel fonts and wild navigation.',
  palette: ['#0d0d0d', '#ff3d00', '#e0e0e0', '#00e5ff'],
  links: [['related', 'preloaders']],
});
n('splash-intros', 'Splash Intros', 'flash-era', { era: [1998, 2006], summary: 'Animated entry pages with a "skip intro" link — the original page transition.' });
n('pixel-fonts-web', 'Pixel Fonts', 'flash-era', { era: [1999, 2008], summary: 'Tiny aliased bitmap fonts at 8px for crisp Flash UI.', links: [['related', 'pixel-type']] });
n('y2k-futurism', 'Y2K Futurism', 'early-web', {
  era: [1997, 2004],
  summary: 'Millennial optimism: liquid chrome, translucent candy plastics, blobjects, lens flares and techno type.',
  traits: ['Chrome & liquid metal', 'Translucent coloured plastic', 'Blob shapes', 'Techno / extended type', 'Iridescence'],
  palette: ['#c0c8d8', '#7fd1ff', '#ff7ad9', '#b6ff6a', '#1b1f3b'],
  links: [['uses', 'chrome-metal'], ['uses', 'holographic']],
  tags: ['shiny', 'futuristic', 'millennium'],
});
n('blobjects', 'Blobjects', 'y2k-futurism', { era: [1998, 2004], summary: 'Soft, rounded, curvaceous product and icon forms.' });
n('translucent-plastic', 'Translucent Plastics', 'y2k-futurism', { era: [1998, 2003], summary: 'See-through coloured casings and the jelly UI they inspired.', palette: ['#00a5d4', '#ff6f91', '#9be15d', '#ffc75f'] });

n('web-two', 'Web 2.0 & Skeuomorphic', 'digital', { era: [2004, 2013], summary: 'Gloss, gradients and stitched leather — interfaces that imitate the physical.' });
n('glossy-web-two', 'Glossy Web 2.0', 'web-two', {
  era: [2004, 2010],
  summary: 'Wet-look buttons, reflections, starburst badges, gradients and rounded corners on every startup site.',
  traits: ['Glossy highlight on top half', 'Mirror reflections', '"Beta" starburst badges', 'Rounded corners', 'Big friendly type'],
  palette: ['#76b900', '#0ea5e9', '#ff6a00', '#ffffff', '#e6eef5'],
  css: `.gloss {\n  background: linear-gradient(#7fd3ff, #1c8fe0);\n  border-radius: 999px;\n  box-shadow: inset 0 1px #ffffffaa, 0 2px 6px #0004;\n  position: relative;\n}\n.gloss::before {\n  content: ''; position: absolute; inset: 2px 6px 50%;\n  border-radius: 999px;\n  background: linear-gradient(#fffc, #fff2);\n}`,
  tags: ['shiny', 'friendly', '2000s'],
});
n('skeuomorphism', 'Skeuomorphism', 'web-two', {
  era: [2007, 2013],
  summary: 'Interfaces that mimic real materials — leather, linen, wood, felt, paper — with realistic shadows and stitching.',
  traits: ['Textured materials', 'Stitching & torn paper', 'Realistic icons', 'Embossed letterpress text', 'Physical switches'],
  palette: ['#6b4f3a', '#d9c7a7', '#3c3f41', '#f4f1ea'],
  links: [['uses', 'bevel-emboss']],
  tags: ['realistic', 'tactile', 'textured'],
});
n('linen-leather', 'Linen & Leather', 'skeuomorphism', { era: [2010, 2013], summary: 'The signature textures — linen backgrounds and stitched leather headers.' });
n('realistic-icons', 'Realistic Icons', 'skeuomorphism', { era: [2001, 2013], summary: 'Photoreal app icons rendered with lighting, depth and material.' });
n('frutiger-aero', 'Frutiger Aero', 'web-two', {
  era: [2004, 2013],
  summary: 'Optimistic tech-eco aesthetic: glossy bubbles, blue skies, green grass, water, aurora swooshes and humanist sans type.',
  traits: ['Sky & water imagery', 'Glossy orbs & bubbles', 'Aurora swooshes', 'Glass panels', 'Humanist sans'],
  palette: ['#1e90ff', '#7cd4ff', '#8ee000', '#ffffff', '#0a4c8a'],
  fonts: ['Humanist sans'],
  links: [['related', 'aero-glass'], ['related', 'glossy-web-two']],
  tags: ['optimistic', 'nature', 'glossy'],
});
n('aero-glass', 'Aero Glass', 'web-two', { era: [2006, 2012], summary: 'Blurred translucent window frames with glow — glassmorphism a decade early.', links: [['related', 'glassmorphism']] });
n('aqua', 'Aqua', 'web-two', { era: [2000, 2014], summary: 'Jelly-bean buttons, pinstripes and drop shadows — water as an interface material.', palette: ['#3a8ee6', '#e8eef5', '#ffffff'] });

n('flat-era', 'Flat Era', 'digital', { era: [2010, 2020], summary: 'Strip the textures: colour, type and grid do the work.' });
n('metro', 'Metro', 'flat-era', {
  era: [2010, 2015],
  aka: ['Modern UI'],
  summary: 'Typography-first, content-over-chrome: flat coloured live tiles and large light-weight headings.',
  palette: ['#00a4ef', '#7fba00', '#f25022', '#ffb900', '#1f1f1f'],
  links: [['influenced_by', 'swiss-style']],
  tags: ['flat', 'tiles', 'typographic'],
});
n('flat-design', 'Flat Design', 'flat-era', {
  era: [2012, 2016],
  summary: 'No gradients, no textures, no shadows — saturated flat colour, simple icons and generous spacing.',
  palette: ['#1abc9c', '#3498db', '#e74c3c', '#f1c40f', '#34495e'],
  links: [['reaction_against', 'skeuomorphism']],
  tags: ['flat', 'clean', 'colourful'],
});
n('long-shadow', 'Long Shadow', 'flat-design', {
  era: [2013, 2015],
  summary: 'A 45° shadow trailing off the canvas edge — the first crack of depth in flat design.',
  css: `/* generated: many stacked shadows */\n.long { text-shadow: ${'1px 1px #0002, 2px 2px #0002, 3px 3px #0002, …'}; }`,
});
n('flat-two', 'Flat 2.0', 'flat-design', { era: [2014, 2018], summary: 'Flat with subtle shadows and layers to restore affordance.' });
n('material-design', 'Material Design', 'flat-era', {
  era: [2014, null],
  summary: 'Paper-and-ink metaphor: elevation shadows, bold colour, grid-based layouts and meaningful motion.',
  traits: ['Elevation & z-depth', 'Floating action button', 'Ripple feedback', '8dp grid', 'Meaningful motion'],
  palette: ['#6200ee', '#03dac6', '#ffffff', '#121212', '#b00020'],
  css: `.card {\n  border-radius: 12px;\n  box-shadow: 0 1px 3px #0000001f, 0 1px 2px #0000003d; /* elevation 1 */\n}\n.card:hover { box-shadow: 0 10px 20px #00000030, 0 6px 6px #0000003b; }`,
  tags: ['system', 'clean', 'elevation'],
});
n('material-you', 'Material You', 'material-design', { era: [2021, null], summary: 'Dynamic colour extracted from the wallpaper, larger radii, expressive shapes.' });
n('corporate-memphis', 'Corporate Memphis', 'flat-era', {
  era: [2016, 2022],
  aka: ['Alegria', 'Big tech art'],
  summary: 'Flat vector people with tiny heads, huge limbs and non-realistic skin tones, endlessly reused in tech marketing.',
  palette: ['#6c63ff', '#ff6584', '#f9a826', '#3f3d56', '#f2f2f2'],
  links: [['uses', 'flat-vector']],
});

n('post-flat', 'Post-Flat Dimensional', 'digital', { era: [2018, null], summary: 'Depth returns — soft, translucent, tactile and spatial.' });
n('neumorphism', 'Neumorphism', 'post-flat', {
  era: [2019, 2021],
  aka: ['Soft UI'],
  summary: 'Elements extruded from the background itself with paired light and dark shadows — soft, monochrome, low-contrast.',
  traits: ['Same colour as background', 'Dual light/dark shadows', 'Inset = pressed', 'Low contrast'],
  palette: ['#e0e5ec', '#a3b1c6', '#ffffff', '#4d5b7c'],
  links: [['revival_of', 'skeuomorphism']],
  css: `.neu {\n  background: #e0e5ec;\n  border-radius: 20px;\n  box-shadow: 9px 9px 16px #a3b1c6, -9px -9px 16px #ffffff;\n}\n.neu.pressed {\n  box-shadow: inset 6px 6px 10px #a3b1c6, inset -6px -6px 10px #ffffff;\n}`,
  tags: ['soft', 'tactile', 'minimal'],
});
n('glassmorphism', 'Glassmorphism', 'post-flat', {
  era: [2020, null],
  summary: 'Frosted translucent panels floating over vivid blurred colour: background blur, thin light borders, layered depth.',
  traits: ['backdrop-filter blur', 'Semi-transparent fills', '1px light borders', 'Vivid blobs behind', 'Layered depth'],
  palette: ['#ffffff40', '#7b2ff7', '#f107a3', '#00d4ff', '#0b0b1a'],
  links: [['revival_of', 'aero-glass'], ['uses', 'frosted-glass']],
  css: `.glass {\n  background: rgba(255, 255, 255, 0.12);\n  backdrop-filter: blur(18px) saturate(160%);\n  border: 1px solid rgba(255, 255, 255, 0.28);\n  border-radius: 20px;\n  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);\n}`,
  tags: ['translucent', 'modern', 'vivid'],
});
n('liquid-glass', 'Liquid Glass', 'glassmorphism', {
  era: [2025, null],
  summary: 'Glass as a dynamic material: refraction at edges, specular highlights that react to motion, controls that morph and merge.',
  css: `.liquid {\n  background: rgba(255,255,255,.08);\n  backdrop-filter: blur(6px) saturate(180%) brightness(1.1);\n  border-radius: 999px;\n  box-shadow:\n    inset 0 1px 0 rgba(255,255,255,.6),\n    inset 0 -1px 0 rgba(255,255,255,.15),\n    inset 0 0 20px rgba(255,255,255,.12),\n    0 10px 30px rgba(0,0,0,.25);\n}`,
});
n('claymorphism', 'Claymorphism', 'post-flat', {
  era: [2021, null],
  summary: 'Puffy, inflated, clay-like UI: big radii, double inner shadows and pastel fills that look squeezable.',
  palette: ['#ffd6e8', '#c3f0ca', '#bde0fe', '#fff1a8', '#2b2d42'],
  links: [['uses', 'clay-soft-3d']],
  css: `.clay {\n  background: #bde0fe;\n  border-radius: 32px;\n  box-shadow:\n    16px 16px 32px rgba(0,0,0,.15),\n    inset -8px -8px 16px rgba(0,0,0,.12),\n    inset 8px 8px 16px rgba(255,255,255,.7);\n}`,
  tags: ['playful', 'soft', '3d'],
});
n('aurora-gradients', 'Aurora Gradients', 'post-flat', {
  era: [2018, null],
  summary: 'Soft, blurred, slowly drifting colour fields — the default hero background of the 2020s.',
  palette: ['#7f5af0', '#2cb67d', '#ff8ba7', '#00d1ff', '#0b0b14'],
  css: `.aurora {\n  background:\n    radial-gradient(40% 50% at 20% 30%, #7f5af0aa, transparent),\n    radial-gradient(35% 45% at 80% 20%, #00d1ffaa, transparent),\n    radial-gradient(45% 55% at 60% 80%, #ff8ba7aa, transparent),\n    #0b0b14;\n  filter: saturate(140%);\n}`,
  tags: ['gradient', 'soft', 'atmospheric'],
});
n('mesh-gradient', 'Mesh Gradients', 'aurora-gradients', { era: [2019, null], summary: 'Gradients defined across a 2D mesh of colour points for painterly, organic blends.' });
n('spatial-ui', 'Spatial UI', 'post-flat', { era: [2023, null], summary: 'Interfaces floating in 3D space: glass windows, depth-aware lighting, gaze and pinch targets.', links: [['uses', 'frosted-glass']] });
n('dark-ui', 'Dark UI', 'post-flat', { era: [2018, null], summary: 'Dark-first interfaces with elevated greys instead of shadows and desaturated accents.', palette: ['#0d1117', '#161b22', '#30363d', '#58a6ff', '#c9d1d9'] });

n('counter-currents', 'Counter-Currents', 'digital', { era: [2014, null], summary: 'Pushback against polished sameness — raw, loud, editorial, weird.' });
n('web-brutalism', 'Web Brutalism', 'counter-currents', {
  era: [2014, 2019],
  summary: 'Raw HTML honesty: default fonts, visible structure, harsh contrast and deliberate lack of polish.',
  traits: ['Default browser styles', 'Monospace & Times', 'Visible borders & tables', 'No easing, no rounding'],
  palette: ['#ffffff', '#000000', '#0000ff', '#ffff00'],
  links: [['revival_of', 'web-1']],
  tags: ['raw', 'honest', 'anti-polish'],
});
n('neo-brutalism', 'Neo-Brutalism', 'counter-currents', {
  era: [2020, null],
  summary: 'Polished raw: thick black outlines, hard offset shadows, flat saturated colour and chunky grotesque type.',
  traits: ['2–4px black borders', 'Hard offset shadows (no blur)', 'Saturated flat fills', 'Chunky grotesk', 'Buttons that physically "press"'],
  palette: ['#ffde59', '#ff66c4', '#5ce1e6', '#7ed957', '#000000', '#fffdf5'],
  links: [['influenced_by', 'web-brutalism']],
  css: `.nb {\n  background: #ffde59;\n  border: 3px solid #000;\n  border-radius: 8px;\n  box-shadow: 6px 6px 0 #000;\n  transition: transform .1s, box-shadow .1s;\n}\n.nb:active { transform: translate(6px, 6px); box-shadow: 0 0 0 #000; }`,
  tags: ['bold', 'playful', 'loud'],
});
n('anti-design', 'Anti-Design', 'counter-currents', { era: [2016, null], aka: ['New Ugly'], summary: 'Intentional clashes, default-looking chaos and ugliness as a statement against templated beauty.', links: [['influenced_by', 'swiss-punk']] });
n('swiss-revival-web', 'Swiss Revival Web', 'counter-currents', { era: [2016, null], summary: 'Oversized grotesk headlines, strict grids and red accents on the web.', links: [['revival_of', 'swiss-style']] });
n('editorial-web', 'Editorial Web', 'counter-currents', { era: [2015, null], summary: 'Magazine sensibility online: serif display type, asymmetric spreads, generous margins.', links: [['uses', 'serif-grotesk-pairing']] });
n('dev-aesthetic', 'Developer Aesthetic', 'counter-currents', { era: [2018, null], summary: 'Monospace labels, command palettes, terminal motifs and keyboard hints as brand language.', links: [['revival_of', 'terminal-crt']] });
n('acid-graphics', 'Acid Graphics', 'counter-currents', {
  era: [2017, null],
  summary: 'Rave-flyer revival: chrome type, tribal spikes, acid green, warped 3D and dense info layouts.',
  palette: ['#c6ff00', '#000000', '#d9d9d9', '#ff00a8'],
  links: [['influenced_by', 'y2k-futurism'], ['uses', 'chrome-metal']],
  tags: ['rave', 'chrome', 'aggressive'],
});

// ───────────────────────────────────────────── III. INTERNET & SUBCULTURE
n('internet', 'Internet Aesthetics', 'yugen', {
  era: [2008, null],
  summary: 'Aesthetics born, named and spread online — retro-futures, net-native moods and lifestyle visual codes.',
});
n('retrofuturism', 'Retro-Futurisms', 'internet', { summary: 'Yesterday’s tomorrow, rendered today.' });
n('atompunk', 'Atompunk', 'retrofuturism', { era: [1945, 1965], summary: 'The atomic-age future: ray guns, chrome diners, space-race optimism.', links: [['revival_of', 'atomic-age']] });
n('cassette-futurism', 'Cassette Futurism', 'retrofuturism', { era: [1975, 1990], summary: 'Chunky analogue tech imagined forward: CRTs, toggle switches, beige plastic, amber readouts.', palette: ['#d8cfc0', '#ff7a00', '#2b2b2b', '#5f7a61'], links: [['related', 'terminal-crt']] });
n('synthwave', 'Synthwave', 'retrofuturism', {
  era: [2010, null],
  summary: '1980s nostalgia remixed: neon grids, sunset gradients, chrome text, palm silhouettes and night drives.',
  traits: ['Perspective neon grid', 'Striped gradient sun', 'Magenta/cyan neon', 'Chrome script type'],
  palette: ['#2b0f54', '#ff2a6d', '#ff8b00', '#05d9e8', '#d1f7ff'],
  links: [['uses', 'glow']],
  tags: ['neon', '80s', 'nostalgic'],
});
n('outrun', 'Outrun', 'synthwave', { era: [2012, null], summary: 'Driving-game sunset roads, sports cars and endless horizon grids.' });
n('cyberpunk', 'Cyberpunk', 'retrofuturism', {
  era: [1982, null],
  summary: 'High tech, low life: rain-slick neon, dense signage, glitches, kanji and HUD overlays.',
  palette: ['#fcee0a', '#00f0ff', '#ff003c', '#0a0a12'],
  links: [['uses', 'rgb-split'], ['uses', 'glow']],
  tags: ['neon', 'dystopian', 'tech'],
});
n('vaporwave', 'Vaporwave', 'retrofuturism', {
  era: [2011, null],
  summary: 'Ironic consumer nostalgia: pastel pink & teal, classical busts, early-3D grids, Windows 95 chrome and full-width Japanese text.',
  traits: ['Pink / teal gradients', 'Full-width text', 'Early 3D & grids', 'Classical statuary', 'Retro OS windows'],
  palette: ['#ff71ce', '#01cdfe', '#05ffa1', '#b967ff', '#fffb96'],
  links: [['influenced_by', 'city-pop'], ['uses', 'chiseled-gui']],
  tags: ['nostalgic', 'ironic', 'pastel'],
});
n('mallsoft', 'Mallsoft', 'vaporwave', { era: [2013, null], summary: 'Empty atriums, fountains and food courts — the abandoned mall as dreamscape.', links: [['related', 'liminal-spaces']] });
n('solarpunk', 'Solarpunk', 'retrofuturism', { era: [2012, null], summary: 'Hopeful ecological futures: greenery-wrapped architecture, Art Nouveau curves and solar glass.', palette: ['#5aa469', '#f3c969', '#2f6690', '#f5f0e1'], links: [['influenced_by', 'art-nouveau']] });
n('y3k', 'Y3K', 'retrofuturism', { era: [2020, null], summary: 'A revived, more alien Y2K: chrome blobs, metallic gradients, sci-fi glyphs.', links: [['revival_of', 'y2k-futurism']] });

n('net-native', 'Net-Native', 'internet', { summary: 'Aesthetics that could only exist online.' });
n('seapunk', 'Seapunk', 'net-native', { era: [2011, 2013], summary: 'Aquatic neon, dolphins, crude 3D water textures and turquoise everything.', palette: ['#00ffd5', '#1e90ff', '#ff00ff', '#000000'] });
n('webcore', 'Webcore', 'net-native', { era: [2019, null], summary: 'Nostalgia for the early web: cursors, pop-ups, loading bars and pixel badges as decoration.', links: [['revival_of', 'web-1']] });
n('cybercore', 'Cybercore', 'net-native', { era: [2019, null], summary: 'Cluttered digital collage: code, wireframes, HUD elements and neon on black.' });
n('glitch-art', 'Glitch Art', 'net-native', {
  era: [2000, null],
  summary: 'Error as aesthetic: corrupted files, datamoshed video, pixel sorting and colour channel shifts.',
  palette: ['#ff0040', '#00ffea', '#0a0a0a', '#ffffff'],
  links: [['uses', 'datamosh'], ['uses', 'pixel-sort'], ['uses', 'rgb-split']],
  tags: ['broken', 'digital', 'chaotic'],
});
n('post-internet', 'Post-Internet', 'net-native', { era: [2008, 2016], summary: 'Art about how images live online — stock imagery, render aesthetics and screen artefacts as material.' });
n('dreamcore', 'Dreamcore', 'net-native', { era: [2019, null], summary: 'Surreal, nostalgic and uneasy: low-res photos, eyes, clouds, childlike text.', links: [['related', 'liminal-spaces']] });
n('weirdcore', 'Weirdcore', 'dreamcore', { era: [2019, null], summary: 'Disorienting amateur imagery with cryptic captions and unsettling compositions.' });
n('liminal-spaces', 'Liminal Spaces', 'net-native', { era: [2019, null], summary: 'Empty transitional places — corridors, pools, offices — eerily lit and abandoned.' });
n('kidcore', 'Kidcore', 'net-native', { era: [2018, null], summary: 'Primary colours, crayon textures, toys and childhood packaging.', palette: ['#ff0000', '#ffdd00', '#0055ff', '#00cc44'] });

n('lifestyle', 'Lifestyle Aesthetics', 'internet', { summary: 'Mood boards that became visual codes.' });
n('cottagecore', 'Cottagecore', 'lifestyle', { era: [2018, null], summary: 'Pastoral romance: florals, linen, hand-drawn botanicals and soft serif type.', palette: ['#e9dcc9', '#a7c4a0', '#d8a7b1', '#6b705c'] });
n('dark-academia', 'Dark Academia', 'lifestyle', { era: [2015, null], summary: 'Old libraries and candlelight: tweed browns, classical serifs, ink and parchment.', palette: ['#2b2118', '#5c4033', '#a68a64', '#e8dcc2'], links: [['uses', 'garalde']] });
n('coquette', 'Coquette', 'lifestyle', { era: [2022, null], summary: 'Ribbons, lace, pale pink and delicate script.', palette: ['#ffd1dc', '#ffffff', '#f4a6b8', '#8b5e6b'] });
n('gorpcore', 'Gorpcore Graphics', 'lifestyle', { era: [2017, null], summary: 'Outdoor-gear visual language: technical labels, topo lines, utilitarian sans and safety orange.', links: [['uses', 'industrial-sans']] });

// ───────────────────────────────────────────── IV. TECHNIQUES & RENDERING
n('techniques', 'Techniques & Rendering', 'yugen', {
  summary: 'The how beneath the look — print processes, dithering, shaders, glitches, materials.',
});
n('print-processes', 'Print Processes', 'techniques', { summary: 'Looks that are artefacts of physical reproduction.' });
n('halftone', 'Halftone', 'print-processes', {
  era: [1880, null],
  summary: 'Continuous tone simulated with dots of varying size on a rotated screen.',
  links: [['related', 'ordered-dither']],
  tags: ['print', 'dots', 'texture'],
});
n('am-halftone', 'AM Halftone', 'halftone', { summary: 'Amplitude-modulated: fixed grid, variable dot size — the classic rosette.' });
n('fm-stochastic', 'FM / Stochastic', 'halftone', { summary: 'Frequency-modulated: fixed dot size, variable density — no rosettes, finer detail.', links: [['related', 'error-diffusion']] });
n('ben-day-dots', 'Ben-Day Dots', 'print-processes', { era: [1879, 1970], summary: 'Uniform dot patterns for flat tints in cheap comic printing, later monumentalised by Pop Art.', palette: ['#ffde00', '#e4002b', '#0066cc'] });
n('risograph', 'Risograph', 'print-processes', {
  era: [1986, null],
  summary: 'Stencil duplicator printing in fluorescent spot inks: grainy texture, overprinting colours and imperfect registration.',
  traits: ['Fluorescent spot inks', 'Visible grain', 'Misregistration', 'Overprint multiply blends'],
  palette: ['#ff48b0', '#0078bf', '#ffe800', '#00a95c', '#f7f3ea'],
  tags: ['print', 'grainy', 'indie'],
});
n('misregistration', 'Misregistration', 'risograph', { summary: 'Colour layers drifting out of alignment — once an error, now a signature.' });
n('spot-overprint', 'Spot Overprint', 'risograph', { summary: 'Transparent inks layered to make third colours where they cross.' });
n('screen-print', 'Screen Print', 'print-processes', { era: [1910, null], summary: 'Ink pushed through mesh stencils: thick flat colour, slight misalignment, bold posters and textiles.' });
n('letterpress', 'Letterpress', 'print-processes', { era: [1450, null], summary: 'Relief printing — once neutral, now prized for its deep impression into soft paper.', links: [['uses', 'movable-type']] });
n('duotone', 'Duotone', 'print-processes', { summary: 'An image printed in two inks; on screen, any photo mapped to two colours.', palette: ['#1d1a4f', '#ff5e7e'] });
n('cyanotype', 'Cyanotype', 'print-processes', { era: [1842, null], summary: 'Iron-based photographic print yielding Prussian-blue images.', palette: ['#0b3c7d', '#e9eef6'] });
n('photocopy', 'Photocopy', 'print-processes', { era: [1960, null], summary: 'Xerographic generation loss: crushed blacks, toner speckle and blown highlights.' });

n('dithering', 'Dithering & Bit Depth', 'techniques', { summary: 'Simulating tone with too few colours — noise as a feature.' });
n('threshold-1bit', 'Threshold (1-bit)', 'dithering', { summary: 'Each pixel is black if darker than 50%, else white. Brutal and graphic.' });
n('ordered-dither', 'Ordered Dithering', 'dithering', { summary: 'A repeating threshold matrix produces regular crosshatch patterns — fast and characteristic.' });
n('bayer-matrix', 'Bayer Matrix', 'ordered-dither', { summary: 'The recursive 2×2 → 4×4 → 8×8 threshold map behind most ordered dithering.' });
n('error-diffusion', 'Error Diffusion', 'dithering', { summary: 'Quantisation error is pushed onto neighbouring pixels, producing organic, image-adaptive patterns.' });
n('floyd-steinberg', 'Floyd–Steinberg', 'error-diffusion', { era: [1976, null], summary: '7/16 right, 3/16 down-left, 5/16 down, 1/16 down-right — the canonical kernel.' });
n('atkinson', 'Atkinson', 'error-diffusion', { era: [1984, null], summary: 'Diffuses only 6/8 of the error — crisper highlights, deeper shadows, the classic 1-bit Mac look.', links: [['related', 'one-bit-gui']] });
n('jjn', 'Jarvis–Judice–Ninke', 'error-diffusion', { era: [1976, null], summary: '12-neighbour kernel spreading error over three rows — smoother, softer gradients.' });
n('stucki', 'Stucki', 'error-diffusion', { era: [1981, null], summary: 'A sharpened variant of JJN with weights in powers of two.' });
n('sierra', 'Sierra', 'error-diffusion', { era: [1989, null], summary: 'A three-row kernel balancing quality and speed.' });
n('blue-noise', 'Blue Noise', 'dithering', { summary: 'Threshold maps with no low-frequency structure — even, pattern-free stippling.' });
n('palette-constrained', 'Palette-Constrained', 'dithering', { summary: 'Rendering within a fixed hardware or fantasy palette.' });
n('gameboy', 'Handheld 4-Shade', 'palette-constrained', { summary: 'Four shades of pea-green — the iconic handheld LCD palette.', palette: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'] });
n('fantasy-console', 'Fantasy Console', 'palette-constrained', { era: [2015, null], summary: 'Invented retro constraints — 16-colour palettes, 128×128 screens — embraced for creativity.' });

n('pixel-lowfi', 'Pixel & Low-Fi 3D', 'techniques', { summary: 'Resolution limits as style.' });
n('pixel-art', 'Pixel Art', 'pixel-lowfi', {
  era: [1975, null],
  summary: 'Images placed pixel by pixel with limited palettes, deliberate anti-aliasing and clean outlines.',
  palette: ['#1a1c2c', '#5d275d', '#b13e53', '#ef7d57', '#ffcd75', '#a7f070', '#38b764', '#41a6f6'],
  tags: ['pixel', 'game', 'retro'],
});
n('isometric-pixel', 'Isometric Pixel', 'pixel-art', { summary: '2:1 pixel lines building isometric worlds.' });
n('hd-2d', 'HD-2D', 'pixel-art', { era: [2018, null], summary: 'Pixel sprites in 3D environments with modern lighting and depth of field.' });
n('ps1-lowpoly', 'PS1 Low-Poly', 'pixel-lowfi', { era: [1994, 2001], summary: 'Early console 3D: wobbling vertices, warped textures, fog and low resolution.' });
n('affine-warp', 'Affine Texture Warp', 'ps1-lowpoly', { summary: 'Textures sliding and bending without perspective correction.' });
n('vertex-jitter', 'Vertex Jitter', 'ps1-lowpoly', { summary: 'Vertices snapping to a coarse grid, making geometry shimmer.' });
n('voxel', 'Voxel', 'pixel-lowfi', { summary: '3D pixels — worlds built from cubes.' });

n('shaders', 'Shaders & Generative', 'techniques', { summary: 'Images computed per pixel — noise, fields, simulations.' });
n('noise-fields', 'Noise Fields', 'shaders', { summary: 'Coherent pseudo-random noise used for terrain, clouds, textures and motion.', tags: ['generative', 'organic'] });
n('perlin', 'Perlin Noise', 'noise-fields', { era: [1983, null], summary: 'Gradient noise invented for film CGI — the root of procedural texture.' });
n('simplex', 'Simplex Noise', 'noise-fields', { era: [2001, null], summary: 'A faster, artefact-reduced successor on a simplex grid.' });
n('fbm', 'Fractal Brownian Motion', 'noise-fields', { summary: 'Octaves of noise summed at doubling frequency for natural detail.' });
n('domain-warp', 'Domain Warping', 'noise-fields', { summary: 'Feeding noise into its own coordinates for marbled, fluid swirls.' });
n('film-grain', 'Film Grain', 'shaders', { summary: 'Animated luminance noise that adds analogue warmth and hides banding.' });
n('crt-emulation', 'CRT Emulation', 'shaders', { summary: 'Recreating tube displays: scanlines, curvature, phosphor masks, bloom.' });
n('scanlines', 'Scanlines', 'crt-emulation', { summary: 'Dark gaps between raster lines.' });
n('chromatic-aberration', 'Chromatic Aberration', 'crt-emulation', { summary: 'RGB channels separating toward the edges like a cheap lens.', links: [['related', 'rgb-split']] });
n('ascii-render', 'ASCII Rendering', 'shaders', { summary: 'Images rebuilt from characters chosen by density.', tags: ['text', 'retro'] });
n('sdf-raymarch', 'SDF Raymarching', 'shaders', { summary: 'Scenes defined by signed distance functions — smooth unions, infinite repetition.' });
n('reaction-diffusion', 'Reaction–Diffusion', 'shaders', { summary: 'Two simulated chemicals producing coral, spots and fingerprint labyrinths.', tags: ['organic', 'simulation'] });
n('flow-fields', 'Flow Fields', 'shaders', { summary: 'Particles tracing a vector field, drawing hair-like streams.' });
n('voronoi', 'Voronoi', 'shaders', { summary: 'Cells around seed points — crackle, stone, cellular textures.' });

n('glitch', 'Glitch & Distortion', 'techniques', { summary: 'Deliberate breakage of the digital signal.' });
n('datamosh', 'Datamosh', 'glitch', { summary: 'Removing video keyframes so motion bleeds through the wrong image.' });
n('pixel-sort', 'Pixel Sorting', 'glitch', { summary: 'Sorting rows of pixels by brightness to melt an image into streaks.' });
n('rgb-split', 'RGB Split', 'glitch', { summary: 'Offsetting colour channels for a broken-signal ghost.', css: `.split {\n  text-shadow: -3px 0 #ff004c, 3px 0 #00e5ff;\n  mix-blend-mode: screen;\n}` });
n('vhs-tracking', 'VHS Tracking', 'glitch', { summary: 'Tape tracking errors — horizontal jitter, noise bands, colour bleed.' });
n('compression', 'Compression Artefacts', 'glitch', { summary: 'JPEG blocks and banding pushed into visible texture.' });

n('materials', 'Materials & Light', 'techniques', { summary: 'Surface simulation in UI and graphics.' });
n('frosted-glass', 'Frosted Glass', 'materials', { summary: 'Background blur behind a translucent tint.', links: [['related', 'glassmorphism']] });
n('chrome-metal', 'Chrome / Liquid Metal', 'materials', {
  summary: 'Mirror-like metallic gradients with sharp horizon reflections.',
  css: `.chrome {\n  background: linear-gradient(180deg, #fff 0%, #c9d2e0 40%, #2b3240 50%, #9aa8bd 62%, #fff 100%);\n  -webkit-background-clip: text; color: transparent;\n}`,
  tags: ['shiny', 'metal'],
});
n('holographic', 'Holographic', 'materials', {
  summary: 'Iridescent foil — hue shifting with angle.',
  css: `.holo {\n  background: conic-gradient(from 0deg, #ff9a9e, #fad0c4, #a1c4fd, #c2e9fb, #d4fc79, #ff9a9e);\n  filter: saturate(1.4);\n}`,
});
n('clay-soft-3d', 'Clay / Soft 3D', 'materials', { summary: 'Matte, rounded, inflated forms with soft studio light.' });
n('bevel-emboss', 'Bevel & Emboss', 'materials', { summary: 'Light/dark edges making surfaces look raised or stamped.' });
n('glow', 'Glow & Neon', 'materials', { summary: 'Stacked soft shadows that make shapes emit light.', css: `.neon {\n  color: #fff;\n  text-shadow: 0 0 4px #fff, 0 0 12px #ff2a6d, 0 0 28px #ff2a6d, 0 0 60px #ff2a6d;\n}` });

n('image-making', 'Image-Making', 'techniques', { summary: 'Ways of constructing pictures.' });
n('photomontage', 'Photomontage', 'image-making', { era: [1916, null], summary: 'Cut and combined photographs forming new, often political meaning.' });
n('collage', 'Collage', 'image-making', { summary: 'Assembling found paper, images and textures into compositions.' });
n('cut-paper', 'Cut Paper', 'image-making', { summary: 'Flat, layered paper shapes with crisp edges and soft drop shadows.' });
n('scanography', 'Scanography', 'image-making', { summary: 'Objects placed directly on a flatbed scanner — shallow focus, sharp detail.' });
n('gradient-map', 'Gradient Map', 'image-making', { summary: 'Mapping image luminance onto an arbitrary colour ramp.' });

n('illustration', 'Illustration Styles', 'techniques', { summary: 'Recurring illustration languages in contemporary design.' });
n('line-art', 'Line Art', 'illustration', { summary: 'Single-weight contour drawing with no fills.' });
n('flat-vector', 'Flat Vector', 'illustration', { summary: 'Geometric shapes, flat fills, minimal detail.' });
n('isometric', 'Isometric', 'illustration', { summary: '30° axonometric drawing — orderly little worlds without vanishing points.' });
n('gradient-vector', 'Gradient Vector', 'illustration', { summary: 'Vector shapes shaded with smooth gradients and grain.' });
n('hand-drawn', 'Hand-Drawn', 'illustration', { summary: 'Imperfect marker, pencil and brush lines as warmth and authenticity.' });
n('soft-3d-characters', '3D Characters', 'illustration', { era: [2019, null], summary: 'Rounded rendered mascots and scenes replacing flat illustration.' });

// ───────────────────────────────────────────── V. TYPOGRAPHY
n('typography', 'Typography', 'yugen', { summary: 'Letterform classification, typographic practice and the technologies that shaped type.' });
n('type-classification', 'Classification', 'typography', { summary: 'Families of letterforms, extending the Vox-ATypI system.' });

n('serif', 'Serif', 'type-classification', { summary: 'Letters finished with strokes at their terminals, descended from inscriptions and the broad-nib pen.' });
n('humanist-serif', 'Humanist Serif', 'serif', { era: [1465, null], aka: ['Venetian'], summary: 'The first romans: slanted e-bar, low contrast, calligraphic stress.', face: 'Sorts Mill Goudy', traits: ['Slanted crossbar on e', 'Diagonal stress', 'Low contrast', 'Heavy serifs'] });
n('garalde', 'Garalde', 'serif', { era: [1495, null], aka: ['Old Style'], summary: 'Refined Renaissance romans: horizontal e-bar, moderate contrast, elegant and highly readable.', face: 'EB Garamond', traits: ['Horizontal e-bar', 'Bracketed serifs', 'Inclined stress'] });
n('transitional', 'Transitional', 'serif', { era: [1690, null], summary: 'Enlightenment rationality: vertical stress, sharper contrast, wider proportions.', face: 'Libre Baskerville' });
n('didone', 'Didone', 'serif', { era: [1780, null], aka: ['Modern'], summary: 'Extreme thick/thin contrast, hairline unbracketed serifs, vertical stress — fashion’s typeface.', face: 'Bodoni Moda', traits: ['Hairline serifs', 'Extreme contrast', 'Vertical stress', 'Ball terminals'], tags: ['fashion', 'elegant'] });
n('fat-face', 'Fat Face', 'didone', { era: [1810, null], summary: 'Didone pushed to maximum weight for posters.', face: 'Abril Fatface' });
n('slab', 'Slab Serif', 'serif', { era: [1815, null], aka: ['Mécane'], summary: 'Heavy rectangular serifs with little contrast — industrial and loud.', face: 'Roboto Slab' });
n('egyptian', 'Egyptian', 'slab', { era: [1815, null], summary: 'Unbracketed, monoline slabs.', face: 'Arvo' });
n('clarendon', 'Clarendon', 'slab', { era: [1845, null], summary: 'Bracketed slabs with ball terminals — warm and sturdy.', face: 'Zilla Slab' });
n('typewriter-slab', 'Typewriter Slab', 'slab', { summary: 'Fixed-width slabs from the typewriter.', face: 'Courier Prime', sample: 'Memo', links: [['related', 'typewriter-mono']] });
n('glyphic', 'Glyphic', 'serif', { aka: ['Incised'], summary: 'Chiselled forms from stone inscriptions — triangular, flared serifs.', face: 'Cinzel', sample: 'MONVMENTVM' });

n('sans-serif', 'Sans Serif', 'type-classification', { summary: 'Letters without serifs — from 19th-century grotesques to contemporary neutrals.' });
n('grotesque', 'Grotesque', 'sans-serif', { era: [1816, null], summary: 'Early sans: slight contrast, quirky shapes, often a double-storey g.', face: 'Schibsted Grotesk' });
n('neo-grotesque', 'Neo-Grotesque', 'sans-serif', { era: [1957, null], summary: 'Rationalised grotesques: uniform, neutral, horizontal terminals — the Swiss workhorse.', face: 'Inter', links: [['related', 'swiss-style']], traits: ['Horizontal terminals', 'Tight apertures', 'Uniform width'] });
n('geometric-sans', 'Geometric Sans', 'sans-serif', { era: [1927, null], summary: 'Built from circle, square and triangle — pure, single-storey a.', face: 'Jost', links: [['related', 'bauhaus']] });
n('humanist-sans', 'Humanist Sans', 'sans-serif', { era: [1928, null], summary: 'Sans with calligraphic proportions and open apertures — warm and legible.', face: 'Source Sans 3' });
n('industrial-sans', 'Industrial / DIN', 'sans-serif', { era: [1931, null], summary: 'Engineered for signage and standards: condensed, mechanical, rounded-square bowls.', face: 'Barlow' });
n('rounded-sans', 'Rounded Sans', 'sans-serif', { summary: 'Soft terminals — friendly, approachable, toy-like.', face: 'Nunito' });

n('script', 'Script', 'type-classification', { summary: 'Typefaces imitating handwriting, from copperplate to marker.' });
n('formal-script', 'Formal Script', 'script', { summary: 'Copperplate elegance: connected, high-contrast, sloped.', face: 'Pinyon Script', sample: 'Elegance' });
n('brush-script', 'Brush Script', 'script', { summary: 'Dry-brush energy with visible stroke texture.', face: 'Kaushan Script' });
n('calligraphic', 'Calligraphic', 'script', { summary: 'Broad-nib and pointed-pen letterforms.', face: 'Italianno', sample: 'Calligraphy' });
n('handwriting', 'Handwriting', 'script', { summary: 'Casual personal hands — notes, markers, pencils.', face: 'Caveat' });
n('signage-script', 'Signage Script', 'script', { summary: 'Mid-century sign-painter and baseball scripts with swashes.', face: 'Yellowtail' });

n('blackletter', 'Blackletter', 'type-classification', { era: [1150, null], aka: ['Gothic'], summary: 'Dense, angular medieval scripts — now heavy metal, newspapers and tattoos.' });
n('textura', 'Textura', 'blackletter', { summary: 'The most formal, woven-looking blackletter of the first printed bibles.', face: 'UnifrakturCook' });
n('rotunda', 'Rotunda', 'blackletter', { summary: 'Rounder southern-European blackletter.', face: 'Pirata One' });
n('schwabacher', 'Schwabacher', 'blackletter', { summary: 'Earthy, rounded German blackletter of the Reformation.', face: 'Grenze Gotisch' });
n('fraktur', 'Fraktur', 'blackletter', { summary: 'Broken, ornate German blackletter in use until the 1940s.', face: 'UnifrakturMaguntia' });

n('monospace', 'Monospace', 'type-classification', { summary: 'Every glyph the same width.' });
n('typewriter-mono', 'Typewriter', 'monospace', { summary: 'Mechanical, slightly irregular office type.', face: 'Courier Prime', sample: 'qwerty' });
n('code-mono', 'Code', 'monospace', { summary: 'Designed for programming: distinct 0/O, 1/l/I, ligatures.', face: 'JetBrains Mono', sample: '=> != {}' });
n('bitmap-mono', 'Terminal Bitmap', 'monospace', { summary: 'Pixel-grid monospace from terminals and DOS.', face: 'VT323', links: [['related', 'terminal-crt']] });

n('display', 'Display', 'type-classification', { summary: 'Typefaces for size and personality, not running text.' });
n('stencil', 'Stencil', 'display', { summary: 'Bridges break the counters — military, industrial, crate-stamped.', face: 'Stardos Stencil' });
n('inline-outline', 'Inline & Outline', 'display', { summary: 'Strokes hollowed or striped for decorative headline impact.', face: 'Monoton' });
n('psychedelic-type', 'Psychedelic Display', 'display', { summary: 'Swollen, melting letters filling their space.', face: 'Shrikhand', links: [['related', 'psychedelic']] });
n('deco-display', 'Deco Display', 'display', { summary: 'Hairline geometry and high-waisted capitals of the 1920s.', face: 'Poiret One', links: [['related', 'art-deco']] });
n('techno-display', 'Techno / Sci-Fi', 'display', { summary: 'Squared, extended letters signalling technology.', face: 'Orbitron', links: [['related', 'y2k-futurism']] });
n('pixel-type', 'Pixel Type', 'display', { summary: 'Letters on a coarse pixel grid.', face: 'Press Start 2P', sample: 'PRESS START' });
n('distressed-type', 'Distressed', 'display', { summary: 'Worn, stamped, eroded letterforms.', face: 'Rubik Dirt' });
n('condensed-display', 'Ultra-Condensed', 'display', { summary: 'Tall, tightly packed headline letters for maximum size in minimum width.', face: 'Big Shoulders Display' });

n('non-latin', 'Non-Latin Scripts', 'type-classification', { summary: 'Writing systems with their own typographic traditions.' });
n('devanagari', 'Devanagari', 'non-latin', { summary: 'Abugida with the characteristic headline (shirorekha) joining letters.', face: 'Tiro Devanagari Hindi', sample: 'देवनागरी' });
n('bengali', 'Bengali', 'non-latin', { summary: 'Eastern Brahmic script with a hanging headline and rounded forms.', face: 'Hind Siliguri', sample: 'বাংলা লিপি' });
n('cjk', 'CJK', 'non-latin', { summary: 'Chinese, Japanese and Korean — thousands of glyphs on a square em.', face: 'Noto Sans JP', sample: '幽玄' });
n('mincho', 'Mincho / Song', 'cjk', { summary: 'Serif-like CJK with triangular stroke ends.', face: 'Noto Serif JP', sample: '明朝体' });
n('gothic-hei', 'Gothic / Hei', 'cjk', { summary: 'Sans-like monoline CJK.', face: 'Noto Sans JP', sample: 'ゴシック' });
n('arabic', 'Arabic', 'non-latin', { summary: 'Cursive right-to-left script with a deep calligraphic tradition.', face: 'Amiri', sample: 'الخط العربي' });
n('naskh', 'Naskh', 'arabic', { summary: 'The legible text hand of most Arabic print.', face: 'Amiri', sample: 'نسخ' });
n('kufic', 'Kufic', 'arabic', { summary: 'Angular, geometric early style — also square architectural Kufic.', face: 'Reem Kufi', sample: 'كوفي' });
n('nastaliq', 'Nastaliq', 'arabic', { summary: 'Sloping, hanging Persian/Urdu hand.', face: 'Noto Nastaliq Urdu', sample: 'نستعلیق' });
n('cyrillic', 'Cyrillic', 'non-latin', { summary: 'Script of Russian, Ukrainian, Serbian and more.', face: 'PT Serif', sample: 'Кириллица' });
n('greek', 'Greek', 'non-latin', { summary: 'The alphabet that gave Latin its capitals.', face: 'GFS Didot', sample: 'Ελληνικά' });
n('hebrew', 'Hebrew', 'non-latin', { summary: 'Square right-to-left abjad with heavy horizontals.', face: 'Frank Ruhl Libre', sample: 'עברית' });

n('type-practice', 'Typographic Practice', 'typography', { summary: 'How type is used, not which type.' });
n('expressive-type', 'Expressive Type', 'type-practice', { summary: 'Letters as image and gesture — scale, overlap and rotation over legibility.' });
n('kinetic-type', 'Kinetic Type', 'type-practice', { summary: 'Typography in motion: words that move, morph and perform.', links: [['related', 'text-split']] });
n('hero-type', 'Oversized Hero Type', 'type-practice', { era: [2015, null], summary: 'Headlines at viewport scale, cropped by the edges.' });
n('stacked-type', 'Stacked & Justified', 'type-practice', { summary: 'Words sized to lock into a solid block.' });
n('type-as-image', 'Type as Image', 'type-practice', { summary: 'Letterforms carrying the whole visual — no other imagery.' });
n('serif-grotesk-pairing', 'Serif × Grotesk', 'type-practice', { era: [2015, null], summary: 'Elegant display serif against a neutral grotesk — the contemporary editorial pairing.' });

n('type-tech', 'Type Technology', 'typography', { summary: 'Each technology left fingerprints on letterforms.' });
n('movable-type', 'Movable Type', 'type-tech', { era: [1450, null], summary: 'Individual cast metal sorts, hand-set in a composing stick.' });
n('hot-metal', 'Hot Metal', 'type-tech', { era: [1886, 1980], summary: 'Machines casting whole lines or individual sorts on demand.' });
n('phototype', 'Phototypesetting', 'type-tech', { era: [1950, 1990], summary: 'Type projected from film — free kerning, tight setting, distortion.' });
n('dry-transfer', 'Dry Transfer', 'type-tech', { era: [1961, 1990], summary: 'Rub-down lettering sheets that let anyone set display type.' });
n('postscript', 'PostScript / Desktop', 'type-tech', { era: [1984, null], summary: 'Outline fonts and the desktop publishing revolution.' });
n('opentype', 'OpenType', 'type-tech', { era: [1996, null], summary: 'Cross-platform fonts with ligatures, alternates and language features.' });
n('variable-fonts', 'Variable Fonts', 'type-tech', { era: [2016, null], summary: 'A single font file interpolating continuously along axes like weight, width and slant.', links: [['related', 'kinetic-type']] });
n('color-fonts', 'Colour Fonts', 'type-tech', { era: [2016, null], summary: 'Fonts carrying multiple colours, gradients and layers.' });

// ───────────────────────────────────────────── VI. LAYOUT & COMPOSITION
n('layout', 'Layout & Composition', 'yugen', { summary: 'Structures that organise the page and the screen.' });
n('grid-systems', 'Grid Systems', 'layout', { summary: 'Invisible architecture.' });
n('manuscript-grid', 'Manuscript Grid', 'grid-systems', { summary: 'A single text block with margins — books and long reads.' });
n('column-grid', 'Column Grid', 'grid-systems', { summary: 'Multiple columns with gutters; the default of newspapers and the web.' });
n('modular-grid', 'Modular Grid', 'grid-systems', { summary: 'Columns crossed with rows into modules — the Swiss engine.', links: [['related', 'swiss-style']] });
n('baseline-grid', 'Baseline Grid', 'grid-systems', { summary: 'Every line of text locked to a shared vertical rhythm.' });
n('hierarchical-grid', 'Hierarchical Grid', 'grid-systems', { summary: 'Irregular, content-driven proportions.' });
n('bento-grid', 'Bento Grid', 'grid-systems', { era: [2022, null], summary: 'Rounded compartments of mixed sizes, each holding one idea — product pages and dashboards.', links: [['related', 'post-flat']], tags: ['modern', 'cards'] });
n('masonry', 'Masonry', 'grid-systems', { era: [2010, null], summary: 'Fixed columns, variable heights, items packed tightly.' });
n('breaking-grid', 'Breaking the Grid', 'layout', { summary: 'Deliberate deviation for tension and energy.' });
n('broken-grid', 'Broken Grid', 'breaking-grid', { summary: 'Overlapping images and type that cross column lines.' });
n('asymmetric-balance', 'Asymmetric Balance', 'breaking-grid', { summary: 'Unequal masses balanced by tension and white space.' });
n('deconstructed-layout', 'Deconstructed Layout', 'breaking-grid', { summary: 'Fragmented hierarchy, layered text and multiple reading paths.' });
n('proportion', 'Proportion Systems', 'layout', { summary: 'Ratios that govern size and placement.' });
n('golden-ratio', 'Golden Ratio', 'proportion', { summary: '1 : 1.618 — the self-similar rectangle and its spiral.' });
n('van-de-graaf', 'Van de Graaf Canon', 'proportion', { summary: 'A geometric construction placing a text block in harmonious margins.' });
n('modular-scale', 'Modular Scale', 'proportion', { summary: 'Type sizes derived from a single ratio.' });
n('web-patterns', 'Web Patterns', 'layout', { summary: 'Recurring structures of the scrolling page.' });
n('scrollytelling', 'Scrollytelling', 'web-patterns', { summary: 'Narratives that unfold step-by-step as the reader scrolls.' });
n('horizontal-scroll', 'Horizontal Scroll', 'web-patterns', { summary: 'Vertical input mapped to sideways travel through panels.' });
n('split-screen', 'Split Screen', 'web-patterns', { summary: 'Two halves, two ideas — often one fixed, one scrolling.' });
n('card-systems', 'Card Systems', 'web-patterns', { summary: 'Modular rectangles packaging content for any screen.' });
n('full-bleed', 'Full-Bleed Editorial', 'web-patterns', { summary: 'Images running edge-to-edge between narrow text measures.' });

// ───────────────────────────────────────────── VII. MOTION & INTERACTION
n('motion', 'Motion & Interaction', 'yugen', { summary: 'The award-site layer — how interfaces move and respond.' });
n('scroll-motion', 'Scroll Motion', 'motion', { summary: 'Scroll as the timeline.' });
n('parallax', 'Parallax', 'scroll-motion', { summary: 'Layers moving at different speeds to suggest depth.' });
n('scroll-pinning', 'Pinning', 'scroll-motion', { summary: 'A section held in place while its contents animate.' });
n('scroll-scrub', 'Scroll Scrubbing', 'scroll-motion', { summary: 'Video or 3D frames advanced directly by scroll position.' });
n('scroll-driven-css', 'Scroll-Driven CSS', 'scroll-motion', { era: [2023, null], summary: 'Native CSS animation timelines bound to scroll and view progress.' });
n('cursor', 'Cursor Play', 'motion', { summary: 'The pointer as a design element.' });
n('custom-cursor', 'Custom Cursor', 'cursor', { summary: 'Replacement cursors that grow, morph and label what is underneath.' });
n('magnetic-buttons', 'Magnetic Buttons', 'cursor', { summary: 'Elements drawn toward the pointer as it approaches.' });
n('cursor-trails', 'Cursor Trails', 'cursor', { summary: 'Images, particles or ink following the pointer.' });
n('spotlight-reveal', 'Spotlight Reveal', 'cursor', { summary: 'A circular mask revealing a hidden layer under the pointer.' });
n('transitions', 'Transitions', 'motion', { summary: 'Moving between states and pages.' });
n('page-transitions', 'Page Transitions', 'transitions', { summary: 'Continuity across navigation — wipes, morphs, shared elements.' });
n('flip', 'FLIP', 'page-transitions', { summary: 'First, Last, Invert, Play — animating layout changes cheaply.' });
n('view-transitions', 'View Transitions', 'page-transitions', { era: [2023, null], summary: 'Native browser API morphing snapshots between DOM states.' });
n('preloaders', 'Preloaders', 'transitions', { summary: 'Counting numbers, filling bars and logo builds that turn waiting into intro.' });
n('text-split', 'Split-Text Reveals', 'transitions', { summary: 'Lines, words or letters animated in sequence with masks and stagger.' });
n('webgl-experiences', 'WebGL Experiences', 'motion', { summary: 'GPU-rendered moments in the browser.' });
n('shader-heroes', 'Shader Heroes', 'webgl-experiences', { summary: 'Full-screen fragment shaders as living hero backgrounds.', links: [['uses', 'noise-fields']] });
n('hover-distortion', 'Hover Distortion', 'webgl-experiences', { summary: 'Images rippling, liquefying or displacing under the pointer.' });
n('particle-type', 'Particle Type', 'webgl-experiences', { summary: 'Words built from thousands of particles that scatter and reform.' });
n('product-3d', '3D Product Scenes', 'webgl-experiences', { summary: 'Real-time rendered products you can rotate and configure.' });
n('micro-interactions', 'Micro-Interactions', 'motion', { summary: 'Small feedback moments.' });
n('hover-states', 'Hover States', 'micro-interactions', { summary: 'Responses that confirm interactivity.' });
n('lottie', 'Vector Animation', 'micro-interactions', { summary: 'Lightweight vector animations exported from motion tools.' });
n('haptic-feedback', 'Haptic Feedback', 'micro-interactions', { summary: 'Springs, squash and bounce that make UI feel physical.' });
n('smooth-scroll', 'Smooth Scroll', 'motion', { summary: 'Interpolated, inertial scroll for a cinematic feel.' });
