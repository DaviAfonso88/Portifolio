import { getDictionary } from '../../../lib/dictionary';
import { EducationList, PositionEntry } from '../../../components/public/experience-entries';

interface ExperienciasPageProps {
  params: Promise<{ locale: string }>;
}

export default async function ExperienciasPage({ params }: ExperienciasPageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);

  return (
    <div className="px-5 md:px-20 py-12 md:py-20">
      <div className="mx-auto max-w-[1180px] flex flex-col gap-10">
        <h1 className="font-serif text-4xl md:text-[56px] leading-[1.1] tracking-[-0.02em] text-ink font-normal">
          {dict.experiences.headline}
        </h1>

        <div className="flex flex-col border-b border-rule">
          {dict.experiences.positions.map((pos) => (
            <PositionEntry key={`${pos.company}-${pos.period}`} position={pos} headingLevel="h2" />
          ))}
        </div>

        <section className="flex flex-col gap-6 pt-4">
          <h2 className="font-serif text-3xl md:text-[40px] tracking-tight text-ink font-normal">
            {dict.experiences.educationTitle}
          </h2>
          <EducationList items={dict.experiences.education} />
        </section>
      </div>
    </div>
  );
}
