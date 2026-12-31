import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Dictionary } from '../../lib/dictionary';
import { getProjectMedia } from '../../lib/project-media';
import { ProjectMedia } from './project-media';

type Project = Dictionary['projects']['items'][number];

/** Keeps multi-word technologies such as "Claude Code" on one line when the list wraps. */
export function formatStack(stack: string[]): string {
  return stack.map((item) => item.replace(/ /g, '\u00A0')).join(' · ');
}

export function ProjectStatus({ status, isLive }: { status: string; isLive: boolean }) {
  return (
    <span
      className={
        isLive
          ? 'rounded-[3px] border border-success/30 bg-success/10 px-2 py-1 font-mono text-[11px] text-success'
          : 'rounded-[3px] border border-rule px-2 py-1 font-mono text-[11px] text-ink-2'
      }
    >
      {status}
    </span>
  );
}

interface ProjectRowProps {
  project: Project;
  href: string;
  locale: string;
  detailsLabel: string;
  headingLevel: 'h2' | 'h3';
}

export function ProjectRow({ project, href, locale, detailsLabel, headingLevel: Heading }: ProjectRowProps) {
  const hasMedia = getProjectMedia(project.slug) !== undefined;

  return (
    <article
      className={`group relative grid grid-cols-1 gap-6 md:gap-10 lg:gap-16 items-center py-10 md:py-12 border-t border-rule ${
        hasMedia ? 'md:grid-cols-[1fr_44%]' : ''
      }`}
    >
      <div className="flex flex-col gap-3.5 max-w-[72ch] order-2 md:order-none">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-1">
          <ProjectStatus status={project.status} isLive={project.isLive} />
          <span className="text-sm text-ink-3">{project.kind}</span>
          <span className="font-mono text-xs text-ink-3">{project.period}</span>
        </div>
        <Heading className="font-serif text-[30px] md:text-[34px] lg:text-[40px] leading-[1.1] text-ink text-balance font-normal">
          <Link
            href={href}
            className="transition-colors group-hover:text-accent after:absolute after:inset-0 after:content-['']"
          >
            {project.title}
          </Link>
        </Heading>
        <p className="text-base md:text-[17px] leading-[1.6] text-ink">{project.summary}</p>
        <p className="text-[15px] leading-[1.6] text-ink-2">{project.highlight}</p>
        <p className="font-mono text-xs leading-[1.7] text-ink-3">{formatStack(project.stack)}</p>
        <span aria-hidden="true" className="inline-flex items-center gap-1.5 pt-1 text-[15px] font-medium text-accent">
          {detailsLabel}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>

      {hasMedia && (
        <div className="order-1 md:order-none transition-transform duration-200 group-hover:-translate-y-0.5">
          <ProjectMedia slug={project.slug} locale={locale} steps={project.flow} variant="card" />
        </div>
      )}
    </article>
  );
}
