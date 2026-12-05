/**
 * Your own media, per node id. Drop files into /public/media/<id>/ and list
 * them here; they appear in the node's detail panel and as its card cover.
 *
 * Example:
 *   'swiss-style': ['/media/swiss-style/poster-01.jpg', '/media/swiss-style/poster-02.jpg'],
 */
export const MEDIA: Record<string, string[]> = {};

/**
 * Optional full-bleed backdrop behind the landing card (e.g. '/media/landing.jpg').
 * Leave null to use a drifting wall of the atlas's own specimens.
 */
export const LANDING_BG: string | null = null;
