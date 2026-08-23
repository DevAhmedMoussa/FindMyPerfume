import { Link } from 'react-router-dom';
import { Wind, Heart, Anchor, Clock, Radio, Footprints, ShoppingBag, Gem, Landmark } from 'lucide-react';
import { Header } from '../components/Header';
import { useLanguage } from '../context/LanguageContext';

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="flex items-baseline gap-3 pb-6 border-b border-ink/10 mb-8">
      <span className="w-[5px] h-[5px] rounded-full bg-red flex-shrink-0" />
      <div>
        <div className="text-[11.5px] uppercase tracking-[.14em] opacity-45">{eyebrow}</div>
        <h2 className="font-serif font-light text-[28px] sm:text-[33px] tracking-tight m-0 mt-1">{title}</h2>
      </div>
    </div>
  );
}

export default function NewToPerfumesPage() {
  const { t } = useLanguage();

  const PYRAMID_TIERS = [
    {
      label: t('guide_top_label'),
      time: t('guide_top_time'),
      blurb: t('guide_top_blurb'),
      icon: Wind,
      width: '42%',
      bg: '#ce1126',
      text: '#fff',
    },
    {
      label: t('guide_heart_label'),
      time: t('guide_heart_time'),
      blurb: t('guide_heart_blurb'),
      icon: Heart,
      width: '70%',
      bg: '#0e0e0e',
      text: '#fbfaf9',
    },
    {
      label: t('guide_base_label'),
      time: t('guide_base_time'),
      blurb: t('guide_base_blurb'),
      icon: Anchor,
      width: '100%',
      bg: '#e6e3df',
      text: '#0e0e0e',
    },
  ];

  const TERMS = [
    {
      icon: Clock,
      term: t('guide_longevity'),
      blurb: t('guide_longevity_blurb'),
    },
    {
      icon: Radio,
      term: t('guide_projection'),
      blurb: t('guide_projection_blurb'),
    },
    {
      icon: Footprints,
      term: t('guide_sillage'),
      blurb: t('guide_sillage_blurb'),
    },
  ];

  const CONCENTRATIONS = [
    { name: t('guide_cologne'), pct: '2–5%', longevity: '~2 hrs', width: 22 },
    { name: t('guide_edt'), pct: '5–15%', longevity: '3–5 hrs', width: 42 },
    { name: t('guide_edp'), pct: '15–20%', longevity: '5–8 hrs', width: 62 },
    { name: t('guide_parfum'), pct: '20–30%', longevity: '8+ hrs', width: 82 },
    { name: t('guide_extrait'), pct: '30–40%', longevity: '10+ hrs', width: 100 },
  ];

  const CATEGORIES = [
    {
      icon: ShoppingBag,
      title: t('guide_designer'),
      points: [t('guide_designer_p1'), t('guide_designer_p2'), t('guide_designer_p3')],
    },
    {
      icon: Gem,
      title: t('guide_niche'),
      points: [t('guide_niche_p1'), t('guide_niche_p2'), t('guide_niche_p3')],
    },
    {
      icon: Landmark,
      title: t('guide_local'),
      points: [t('guide_local_p1'), t('guide_local_p2'), t('guide_local_p3')],
    },
  ];

  return (
    <div className="min-h-screen bg-cream text-ink font-sans">
      <Header />
      <main className="px-5 sm:px-[52px] pt-12 pb-24 max-w-[880px] mx-auto">
        {/* Hero */}
        <div className="flex items-center gap-2.5 text-[13px] opacity-45 mb-4">
          <span className="w-[5px] h-[5px] rounded-full bg-red" />
          {t('guide_eyebrow')}
        </div>
        <h1 className="font-serif font-light text-[42px] sm:text-[64px] leading-[1.02] tracking-tight m-0 max-w-[16ch]">
          {t('guide_title_a')} <span className="italic text-red">{t('guide_title_em')}</span>
        </h1>
        <p className="max-w-[52ch] text-[16.5px] leading-[1.7] opacity-60 mt-5">
          {t('guide_subtitle')}
        </p>

        {/* 1. Fragrance pyramid */}
        <section className="mt-16">
          <SectionHeading eyebrow={t('guide_s1_eyebrow')} title={t('guide_s1_title')} />
          <p className="text-[15px] leading-[1.7] opacity-65 max-w-[56ch] mb-8">
            {t('guide_s1_intro')}
          </p>
          <div className="flex flex-col items-center gap-[3px]">
            {PYRAMID_TIERS.map((tier) => (
              <div
                key={tier.label}
                style={{ width: tier.width, background: tier.bg, color: tier.text }}
                className="flex items-center gap-4 px-5 py-4 sm:py-5 transition-all"
              >
                <tier.icon className="w-5 h-5 flex-shrink-0 opacity-80" />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-serif text-lg leading-none">{tier.label}</span>
                    <span className="text-[11px] opacity-70 whitespace-nowrap">{tier.time}</span>
                  </div>
                  <p className="text-[12.5px] leading-snug opacity-75 mt-1 m-0">{tier.blurb}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Longevity / Projection / Sillage */}
        <section className="mt-20">
          <SectionHeading eyebrow={t('guide_s2_eyebrow')} title={t('guide_s2_title')} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {TERMS.map(({ icon: Icon, term, blurb }) => (
              <div key={term} className="bg-white p-6 border border-ink/10 text-center">
                <div className="w-11 h-11 rounded-full bg-cream flex items-center justify-center mx-auto">
                  <Icon className="w-5 h-5 text-red" />
                </div>
                <div className="font-serif text-xl mt-4">{term}</div>
                <p className="text-[13px] leading-relaxed opacity-60 mt-2 m-0">{blurb}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Concentration ladder */}
        <section className="mt-20">
          <SectionHeading eyebrow={t('guide_s3_eyebrow')} title={t('guide_s3_title')} />
          <p className="text-[15px] leading-[1.7] opacity-65 max-w-[56ch] mb-8">
            {t('guide_s3_intro')}
          </p>
          <div className="grid gap-4">
            {CONCENTRATIONS.map((c, i) => (
              <div key={c.name}>
                <div className="flex items-baseline justify-between gap-3 mb-1.5 flex-wrap">
                  <span className="font-serif text-[17px]">{c.name}</span>
                  <span className="text-[12px] opacity-45 whitespace-nowrap">
                    {c.pct} · {c.longevity}
                  </span>
                </div>
                <div className="h-2 bg-ink/[.06] w-full">
                  <div
                    className="h-full"
                    style={{
                      width: `${c.width}%`,
                      background: `rgba(206,17,38,${0.35 + (i / (CONCENTRATIONS.length - 1)) * 0.65})`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Designer vs niche vs local */}
        <section className="mt-20">
          <SectionHeading eyebrow={t('guide_s4_eyebrow')} title={t('guide_s4_title')} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {CATEGORIES.map(({ icon: Icon, title, points }) => (
              <div key={title} className="bg-white p-6 border border-ink/10">
                <Icon className="w-6 h-6 text-red" />
                <div className="font-serif text-xl mt-4">{title}</div>
                <ul className="mt-3 space-y-2 p-0 m-0 list-none">
                  {points.map((point) => (
                    <li key={point} className="text-[13px] leading-snug opacity-65 flex gap-2">
                      <span className="text-red flex-shrink-0">·</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="text-center mt-24 pt-16 border-t border-ink/10">
          <p className="text-[13px] opacity-45 mb-5">{t('guide_cta_prompt')}</p>
          <Link
            to="/"
            className="inline-block cursor-pointer border-0 bg-red text-white px-8 py-4 text-[14px] transition-colors hover:bg-ink"
          >
            {t('guide_cta_button')}
          </Link>
        </div>
      </main>
    </div>
  );
}
