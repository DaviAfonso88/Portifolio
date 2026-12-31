import type { Dictionary } from '../../lib/dictionary';
import { formatStack } from './project-row';

type Position = Dictionary['experiences']['positions'][number];
type Education = Dictionary['experiences']['education'][number];

interface PositionEntryProps {
  position: Position;
  headingLevel: 'h2' | 'h3';
}

export function PositionEntry({ position, headingLevel: Heading }: PositionEntryProps) {
  return (
    <article className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 md:gap-12 py-10 md:py-12 border-t border-rule">
      <div className="flex flex-col gap-1.5">
        <Heading className="font-serif text-[27px] leading-[1.15] text-ink text-balance font-normal">{position.role}</Heading>
        <span className="text-[15px] text-ink-2">{position.company}</span>
        <span className="font-mono text-xs text-accent pt-1">{position.period}</span>
        <span className="text-[13px] leading-[1.5] text-ink-3">{position.regime}</span>
      </div>

      <div className="flex flex-col gap-6">
        <p className="max-w-[66ch] text-[17px] md:text-lg leading-[1.55] text-ink">{position.summary}</p>
        {position.highlights.length > 0 && (
          <ul className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-3.5 pl-5 list-disc text-[15px] leading-[1.65] text-ink-2 marker:text-ink-3">
            {position.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        )}
        <p className="font-mono text-xs leading-[1.7] text-ink-3">{formatStack(position.technologies)}</p>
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
          className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-1 md:gap-12 py-5 border-t border-rule items-baseline"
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
