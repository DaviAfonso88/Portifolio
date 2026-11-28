import type { Dictionary } from '../../lib/dictionary';

type Position = Dictionary['experiences']['positions'][number];
type Education = Dictionary['experiences']['education'][number];

export function PositionEntry({ position }: { position: Position }) {
  return (
    <article className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4 md:gap-10 py-9 border-t border-rule">
      <div className="flex flex-col gap-1.5">
        <span className="text-[17px] font-semibold leading-[1.35] text-ink">{position.role}</span>
        <span className="text-[15px] text-ink-2">{position.company}</span>
        <span className="font-mono text-xs text-accent pt-1">{position.period}</span>
        <span className="text-[13px] leading-[1.5] text-ink-3">{position.regime}</span>
      </div>

      <div className="flex flex-col gap-4 max-w-[72ch]">
        <p className="text-base md:text-[17px] leading-[1.6] text-ink">{position.summary}</p>
        {position.highlights.length > 0 && (
          <ul className="flex flex-col gap-2.5 pl-5 list-disc text-[15px] leading-[1.65] text-ink-2 marker:text-ink-3">
            {position.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        )}
        <p className="font-mono text-xs leading-[1.7] text-ink-3">{position.technologies.join(' · ')}</p>
      </div>
    </article>
  );
}

export function EducationList({ items }: { items: Education[] }) {
  return (
    <div className="flex flex-col border-b border-rule">
      {items.map((item) => (
        <div
          key={item.title}
          className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-1 md:gap-10 py-5 border-t border-rule items-baseline"
        >
          <span className="font-mono text-xs text-ink-3">{item.period}</span>
          <span className="text-[17px] leading-[1.5] text-ink">
            {item.title}
            {item.institution && <span className="text-ink-2"> · {item.institution}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}
