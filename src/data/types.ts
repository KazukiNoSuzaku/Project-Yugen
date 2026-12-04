export type RelType = 'influenced_by' | 'revival_of' | 'reaction_against' | 'uses' | 'related';

export interface RawNode {
  id: string;
  name: string;
  parent: string | null;
  /** [start, end]; end null = ongoing */
  era?: [number, number | null];
  aka?: string[];
  summary?: string;
  traits?: string[];
  palette?: string[];
  fonts?: string[];
  tags?: string[];
  region?: string;
  links?: [RelType, string][];
  /** copyable CSS recipe */
  css?: string;
  /** Google-font family used to render a type specimen */
  face?: string;
  /** sample text for type specimens */
  sample?: string;
}

export interface TaxNode extends RawNode {
  depth: number;
  pillar: string;
  children: string[];
  x: number;
  y: number;
  w: number;
  h: number;
  /** angle from root, radians */
  angle: number;
  leafCount: number;
}
