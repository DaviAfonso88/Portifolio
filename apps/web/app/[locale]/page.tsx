import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getDictionary } from '../../lib/dictionary';
import { ProfilePhoto } from '../../components/public/profile-photo';
import { ProjectRow } from '../../components/public/project-row';
import { primaryButton, secondaryButton } from '../../components/public/button-classes';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

const FEATURED_PROJECTS = 3;

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const featured = dict.projects.items.slice(0, FEATURED_PROJECTS);

  return (
    <div className="flex flex-col">
      <section className="border-b border-rule px-5 md:px-20 pt-12 md:pt-20 pb-10 md:pb-12">
        <div className="mx-auto max-w-[1180px] flex flex-col gap-10 md:gap-16">
          <div className="flex flex-col-reverse items-start gap-8 md:flex-row md:items-center md:justify-between md:gap-12">
            <div className="flex flex-col gap-7 max-w-[760px]">
              <h1 className="font-serif text-[44px] md:text-[64px] lg:text-[80px] leading-[1.04] tracking-[-0.02em] text-ink text-balance font-normal">
                {dict.home.headline}
              </h1>
              <p className="max-w-[56ch] text-lg md:text-xl leading-[1.6] text-ink-2">
                {dict.home.subheadline}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href={`/${locale}/projetos`} className={primaryButton}>
                  {dict.home.ctaProjects}
                  <ArrowRight className="size-4" />
                </Link>
                <Link href={`/${locale}/contato`} className={secondaryButton}>
                  {dict.home.ctaContact}
                </Link>
              </div>
            </div>
            <ProfilePhoto alt={dict.home.photoAlt} size={300} className="size-28 md:size-52 lg:size-[300px] shrink-0 rounded-full dark:ring-1 dark:ring-rule" />
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-6 border-t border-rule pt-8">
            {dict.home.facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-1">
                <dt className="text-[13px] text-ink-3">{fact.label}</dt>
                <dd className="text-[15px] leading-[1.5] text-ink text-pretty">
                  {fact.href ? (
                    <Link
                      href={`/${locale}${fact.href}`}
                      className="text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent"
                    >
                      {fact.value}
                    </Link>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="px-5 md:px-20 pt-14 md:pt-20">
        <div className="mx-auto max-w-[1180px] rounded-[8px] bg-[#1C1A17] dark:bg-[#181614] dark:border dark:border-rule p-7 md:p-12 lg:p-14 flex flex-col gap-10 text-[#FAF8F4]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-14 items-start">
            <h2 className="font-serif text-[34px] md:text-[48px] leading-[1.1] text-[#FAF8F4] font-normal text-balance">
              {dict.home.aiTitleLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
            <div className="flex flex-col items-start gap-7">
              <p className="max-w-[62ch] text-base leading-[1.75] text-[#B5ADA3]">{dict.home.aiBody}</p>
              <Link
                href={`/${locale}/como-trabalho`}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-[4px] bg-[#FAF8F4] px-[22px] text-[15px] font-medium text-[#1C1A17] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E07B54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1A17]"
              >
                {dict.home.aiCta}
                <ArrowRight className="size-4 shrink-0" />
              </Link>
            </div>
          </div>
          <ol className="flex flex-wrap items-center lg:justify-between gap-x-3 gap-y-2.5 border-t border-[#3A342E] pt-7">
            {dict.home.aiFlow.map((step, index) => (
              <li key={step} className="flex items-center gap-3 lg:contents text-base md:text-[17px] text-[#FAF8F4]">
                <span className="lg:text-[17px]">{step}</span>
                {index < dict.home.aiFlow.length - 1 && (
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#E07B54]" />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-5 md:px-20 pt-14 md:pt-20">
        <div className="mx-auto max-w-[1180px] flex flex-col gap-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 className="font-serif text-3xl md:text-[40px] tracking-tight text-ink font-normal">
              {dict.home.featuredTitle}
            </h2>
            <Link href={`/${locale}/projetos`} className="text-sm text-accent hover:underline underline-offset-4">
              {dict.home.allProjectsLink}
            </Link>
          </div>

          <div className="flex flex-col border-b border-rule">
            {featured.map((project) => (
              <ProjectRow
                key={project.slug}
                project={project}
                href={`/${locale}/projetos/${project.slug}`}
                locale={locale}
                detailsLabel={dict.projects.labels.viewDetails}
                headingLevel="h3"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 md:px-20 pt-14 md:pt-20 pb-16 md:pb-24">
        <div className="mx-auto max-w-[1180px] flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-serif text-3xl md:text-[40px] tracking-tight text-ink font-normal">
              {dict.home.contactTitle}
            </h2>
            <p className="text-base leading-[1.6] text-ink-2">{dict.home.contactBody}</p>
          </div>
          <Link href={`/${locale}/contato`} className={`${primaryButton} self-start md:self-auto shrink-0`}>
            {dict.home.ctaContact}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
