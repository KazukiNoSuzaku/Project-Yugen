import { memo, type CSSProperties } from 'react';
import { colorOf, descendants, formatEra, list, PILLAR_META, pillars, softOf, tierLabel } from '../data/graph';
import { MEDIA } from '../data/media';
import type { TaxNode } from '../data/types';
import { CARD } from '../engine/layout';
import { hasOwnSpecimen, hasSpecimen, Specimen } from '../specimens/Specimens';

const counts = new Map<string, number>();
const countOf = (id: string) => {
  if (!counts.has(id)) counts.set(id, descendants(id).length - 1);
  return counts.get(id)!;
};

export function Cover({ n }: { n: TaxNode }) {
  const media = MEDIA[n.id]?.[0];
  if (media) return <img className="cv-img" src={media} alt="" loading="lazy" draggable={false} />;
  const pal = (n.palette ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  const c = colorOf(n.id);
  const initial = n.name.replace(/[^A-Za-z0-9]/g, '')[0] ?? '·';
  if (pal.length >= 2)
    return (
      <div className="cv cv-pal">
        {pal.map((p, i) => <i key={i} style={{ background: p }} />)}
        <b>{initial}</b>
      </div>
    );
  return (
    <div className="cv" style={{ background: `radial-gradient(120% 90% at 20% 0%, ${softOf(n.id)}, transparent 70%), radial-gradient(80% 80% at 100% 100%, ${softOf(n.id)}99, transparent 60%), #f6f1e8` }}>
      <b style={{ color: c }}>{initial}</b>
    </div>
  );
}

export const NodeView = memo(function NodeView({ n, detail, selected }: { n: TaxNode; detail: boolean; selected: boolean }) {
  const d = Math.min(n.depth, 5);
  const style = {
    left: n.x - n.w / 2,
    top: n.y - n.h / 2,
    width: n.w,
    height: n.h,
    '--c': colorOf(n.id),
    opacity: selected ? 1 : `var(--o${d})`,
  } as CSSProperties;

  if (d === 0)
    return (
      <div className="nd nd-root" style={style}>
        <div className="rt-kicker">幽玄 — an atlas of visual culture</div>
        <div className="rt-title">Yūgen</div>
        <div className="rt-sub">A Taxonomy of Design</div>
        <div className="rt-meta">
          {list.length - 1} entries · {pillars.length} pillars · scroll to descend
        </div>
      </div>
    );

  if (d === 1)
    return (
      <div className={`nd nd-pillar${selected ? ' sel' : ''}`} style={style} data-id={n.id}>
        <div className="pl-num">{PILLAR_META[n.id]?.numeral}</div>
        <div className="pl-name">{n.name}</div>
        <div className="pl-meta">{countOf(n.id)} entries</div>
      </div>
    );

  if (d === 2)
    return (
      <div className={`nd nd-domain${selected ? ' sel' : ''}`} style={style} data-id={n.id}>
        <div className="dm-name">{n.name}</div>
        <div className="dm-meta">
          {countOf(n.id)} entries{n.era ? ` · ${formatEra(n)}` : ''}
        </div>
      </div>
    );

  const live = hasSpecimen(n.id);
  return (
    <div className={`nd nd-card d${d}${selected ? ' sel' : ''}`} style={style} data-id={n.id}>
      <div className="cd-prev" style={{ height: CARD[d].ph }}>
        {detail && hasOwnSpecimen(n.id) && !MEDIA[n.id]?.length ? <Specimen id={n.id} width={n.w} /> : <Cover n={n} />}
      </div>
      <div className="cd-body">
        <div className="cd-meta">
          <span>{tierLabel(n)}</span>
          <span>{n.era ? formatEra(n) : live ? '● live' : ''}</span>
        </div>
        <div className="cd-title">{n.name}</div>
      </div>
      {n.children.length > 0 && <div className="cd-kids">+{n.children.length}</div>}
    </div>
  );
});
