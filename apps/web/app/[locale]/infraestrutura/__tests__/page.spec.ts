import { describe, it, expect } from 'vitest';
import { generateStaticParams, generateMetadata } from '../page';
import { getDictionary } from '../../../../lib/dictionary';

describe('InfraestruturaPage', () => {
  it('generates static params for all supported locales (pt-BR and en)', () => {
    expect(generateStaticParams()).toEqual([{ locale: 'pt-BR' }, { locale: 'en' }]);
  });

  it('generates metadata with canonical and alternates for pt-BR', async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ locale: 'pt-BR' }) });

    expect(meta.title).toContain('Infraestrutura');
    expect(meta.alternates?.canonical).toBe('https://davidev.net.br/pt-BR/infraestrutura');
  });

  it('generates metadata with canonical and alternates for en', async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ locale: 'en' }) });

    expect(meta.title).toContain('Infrastructure');
    expect(meta.alternates?.canonical).toBe('https://davidev.net.br/en/infraestrutura');
  });

  it('returns empty metadata object for invalid locale', async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ locale: 'invalid-locale' }) });

    expect(meta).toEqual({});
  });

  it.each(['pt-BR', 'en'])('finds the SEJUSP position the page highlights in %s', (locale) => {
    const sejusp = getDictionary(locale).experiences.positions.find((position) => position.id === 'sejusp');

    expect(sejusp).toBeDefined();
  });
});
