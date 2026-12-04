import { memo, type CSSProperties } from 'react';
import { colorOf, descendants, formatEra, list, PILLAR_META, pillars, softOf, tierLabel } from '../data/graph';
import { MEDIA } from '../data/media';
import type { TaxNode } from '../data/types';
import { isCard } from '../engine/layout';
import { hasSpecimen, Specimen } from '../specimens/Specimens';
import { Formation } from './Formation';

const counts = new Map<string, number>();
const countOf = (id: string) => {
  if (!counts.has(id)) counts.set(id, descendants(id).length - 1);
  return counts.get(id)!;
};

export function Cover({ n }: { n: TaxNode }) {
  const media = MEDIA[n.id]?.[0];
  if (media) return <img className="cv-img" src={media} alt="" loading="lazy" draggable={false} />;
  const pal = (n.palette ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  const initial = n.name.replace(/[^A-Za-z0-9]/g, '')[0] ?? '·';
  if (pal.length >= 2)
    return (
      <div
        className="cv cv-pal"
        style={{
          background: pal
            .slice(0, 4)
            .map((p, i) => `radial-gradient(70% 80% at ${[18, 85, 30, 78][i]}% ${[20, 25, 90, 85][i]}%, ${p}cc, transparent 72%)`)
            .join(', ') + ', #f3ece0',
        }}
      >
        <b>{initial}</b>
      </div>
    );
  const s = softOf(n.id);
  return (
    <div className="cv" style={{ background: `radial-gradient(90% 80% at 25% 15%, ${s}, transparent 70%), radial-gradient(70% 70% at 90% 100%, ${s}aa, transparent 60%), #f3ece0` }}>
      <b>{initial}</b>
    </div>
  );
}

const box = (n: TaxNode, extra: Record<string, unknown> = {}) =>
  ({ left: n.x - n.w / 2, top: n.y - n.h / 2, width: n.w, height: n.h, '--c': colorOf(n.id), '--s': softOf(n.id), ...extra }) as CSSProperties;

export const NodeView = memo(function NodeView({
  n, detail, selected, kin, form,
}: { n: TaxNode; detail: boolean; selected: boolean; kin: boolean; form: boolean }) {
  if (n.depth === 0)
    return (
      <div className="nd nd-root" style={box(n, { opacity: 'var(--o0)' })}>
        <div className="rt-kicker">幽玄 · an atlas of visual culture</div>
        <div className="rt-title">Yūgen</div>
        <div className="rt-sub">a taxonomy of design</div>
        <div className="rt-meta">{list.length - 1} entries · {pillars.length} pillars</div>
      </div>
    );

  if (n.depth === 1)
    return (
      <div className={`nd nd-pillar${form ? '' : ' inert'}`} style={box(n)}>
        <div className="pl-water" style={{ opacity: 'var(--ow)' }}>{n.name}</div>
        {form && (
          <div className="pl-form" data-id={n.id} style={{ opacity: 'var(--of)' }}>
            <Formation pillar={n.id} />
          </div>
        )}
        <div className="pl-cap" data-id={n.id} style={{ opacity: 'var(--oc)' }}>
          <b>{PILLAR_META[n.id]?.numeral}</b>
          <span>{n.name}</span>
          <small>{countOf(n.id)} entries</small>
        </div>
      </div>
    );

  if (!isCard(n))
    return (
      <div className={`nd nd-domain${selected ? ' sel' : ''}`} style={box(n, { opacity: selected ? 1 : 'var(--od)' })} data-id={n.id}>
        <span className="dm-name">{n.name}</span>
        <small>{countOf(n.id)}</small>
      </div>
    );

  const d = Math.max(3, Math.min(n.depth, 5));
  return (
    <div
      className={`nd nd-card d${d}${selected ? ' sel' : ''}${kin ? ' kin' : ''}`}
      style={box(n, { opacity: selected || kin ? 1 : `var(--o${d})` })}
      data-id={n.id}
    >
      <div className="cd-img">
        {detail && hasSpecimen(n.id) && !MEDIA[n.id]?.length ? <Specimen id={n.id} width={n.w} height={n.h} /> : <Cover n={n} />}
      </div>
      <div className="cd-cap">
        <span>{n.name}</span>
        <small>{n.era ? formatEra(n) : tierLabel(n)}</small>
      </div>
      {n.children.length > 0 && <div className="cd-kids">{n.children.length}</div>}
    </div>
  );
});
