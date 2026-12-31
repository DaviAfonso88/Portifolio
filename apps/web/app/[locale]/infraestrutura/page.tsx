import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { isValidLocale, SUPPORTED_LOCALES } from '@davidev/domain';
import { getDictionary } from '../../../lib/dictionary';
import { EducationList, PositionEntry } from '../../../components/public/experience-entries';
import { primaryButton, secondaryButton } from '../../../components/public/button-classes';

interface InfraestruturaPageProps {
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: InfraestruturaPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};

  const { metaTitle, metaDescription } = getDictionary(locale).infrastructure;

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: `https://davidev.net.br/${locale}/infraestrutura`,
      languages: {
        'pt-BR': 'https://davidev.net.br/pt-BR/infraestrutura',
        en: 'https://davidev.net.br/en/infraestrutura',
      },
    },
  };
}

const sectionTitle = 'font-serif text-3xl md:text-[40px] leading-[1.15] tracking-tight text-ink font-normal text-balance';

export default async function InfraestruturaPage({ params }: InfraestruturaPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const data = dict.infrastructure;
  const supportPosition = dict.experiences.positions.find((position) => position.id === 'sejusp');

  return (
    <div className="px-5 md:px-20 py-12 md:py-20">
      <div className="mx-auto max-w-[1180px] flex flex-col gap-16 md:gap-24">
        <header className="flex flex-col gap-6">
          <h1 className="font-serif text-4xl md:text-[56px] leading-[1.1] tracking-[-0.02em] text-ink font-normal text-balance">
            {data.headline}
          </h1>
          <p className="max-w-[62ch] text-lg md:text-xl leading-[1.6] text-ink-2">{data.intro}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href={`/${locale}/contato`} className={primaryButton}>
              {data.ctaContact}
              <ArrowRight className="size-4" />
            </Link>
            <Link href={`/${locale}/experiencias`} className={secondaryButton}>
              {data.ctaExperience}
            </Link>
          </div>
        </header>

        {supportPosition && (
          <section className="flex flex-col gap-6">
            <h2 className={sectionTitle}>{data.supportTitle}</h2>
            <div className="flex flex-col border-b border-rule">
              <PositionEntry position={supportPosition} headingLevel="h3" />
            </div>
          </section>
        )}

        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h2 className={sectionTitle}>{data.operationsTitle}</h2>
            <p className="max-w-[62ch] text-base md:text-[17px] leading-[1.7] text-ink-2">{data.operationsIntro}</p>
          </div>
          <ul className="flex flex-col border-b border-rule">
            {data.operations.map((item) => (
              <li
                key={item.title}
                className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-2 md:gap-12 py-6 border-t border-rule items-baseline"
              >
                <div className="flex flex-col gap-1">
                  <h3 className="text-[17px] font-semibold leading-[1.35] text-ink">{item.title}</h3>
                  <span className="font-mono text-xs text-accent">{item.context}</span>
                </div>
                <p className="max-w-[72ch] text-base leading-[1.7] text-ink-2">{item.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className={sectionTitle}>{data.skillsTitle}</h2>
          <dl className="flex flex-col border-b border-rule">
            {data.skills.map((group) => (
              <div
                key={group.title}
                className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-1 md:gap-12 py-5 border-t border-rule items-baseline"
              >
                <dt className="text-[15px] font-semibold text-ink">{group.title}</dt>
                <dd className="flex flex-col gap-1.5">
                  <span className="text-[15px] leading-[1.6] text-ink">{group.items}</span>
                  <span className="text-sm leading-[1.6] text-ink-3">{group.evidence}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className={sectionTitle}>{dict.experiences.educationTitle}</h2>
          <EducationList items={dict.experiences.education} />
        </section>
      </div>
    </div>
  );
}
