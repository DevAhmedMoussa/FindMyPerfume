import { Link } from 'react-router-dom';
import { Wind, Heart, Anchor, Clock, Radio, Footprints, ShoppingBag, Gem, Landmark } from 'lucide-react';
import { Header } from '../components/Header';

const PYRAMID_TIERS = [
  {
    label: 'Top notes',
    time: 'First 15–30 minutes',
    blurb: 'The opening burst — what you smell right after spraying.',
    icon: Wind,
    width: '42%',
    bg: '#ce1126',
    text: '#fff',
  },
  {
    label: 'Heart notes',
    time: 'Next few hours',
    blurb: "The core character — emerges once the top fades, this is the scent's real personality.",
    icon: Heart,
    width: '70%',
    bg: '#0e0e0e',
    text: '#fbfaf9',
  },
  {
    label: 'Base notes',
    time: 'Lasts for hours',
    blurb: 'The lasting foundation — deep, heavy notes that anchor everything above them.',
    icon: Anchor,
    width: '100%',
    bg: '#e6e3df',
    text: '#0e0e0e',
  },
];

const TERMS = [
  {
    icon: Clock,
    term: 'Longevity',
    blurb: 'How long you can still smell it on your own skin.',
  },
  {
    icon: Radio,
    term: 'Projection',
    blurb: 'How far it radiates outward from your body.',
  },
  {
    icon: Footprints,
    term: 'Sillage',
    blurb: 'The trail it leaves behind as you walk past someone.',
  },
];

const CONCENTRATIONS = [
  { name: 'Eau de Cologne', pct: '2–5%', longevity: '~2 hrs', width: 22 },
  { name: 'Eau de Toilette', pct: '5–15%', longevity: '3–5 hrs', width: 42 },
  { name: 'Eau de Parfum', pct: '15–20%', longevity: '5–8 hrs', width: 62 },
  { name: 'Parfum', pct: '20–30%', longevity: '8+ hrs', width: 82 },
  { name: 'Extrait de Parfum', pct: '30–40%', longevity: '10+ hrs', width: 100 },
];

const CATEGORIES = [
  {
    icon: ShoppingBag,
    title: 'Designer',
    points: ['Mass-market fashion houses', 'Widely available & recognizable', 'Moderate price'],
  },
  {
    icon: Gem,
    title: 'Niche',
    points: ['Small-batch, independent houses', 'Bold, unusual compositions', 'Higher price, built for exclusivity'],
  },
  {
    icon: Landmark,
    title: 'Egyptian & local',
    points: ['Rooted in local ingredients & heritage', 'The brands featured on this site', 'Often better value'],
  },
];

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
  return (
    <div className="min-h-screen bg-cream text-ink font-sans">
      <Header />
      <main className="px-5 sm:px-[52px] pt-12 pb-24 max-w-[880px] mx-auto">
        {/* Hero */}
        <div className="flex items-center gap-2.5 text-[13px] opacity-45 mb-4">
          <span className="w-[5px] h-[5px] rounded-full bg-red" />
          A two-minute primer
        </div>
        <h1 className="font-serif font-light text-[42px] sm:text-[64px] leading-[1.02] tracking-tight m-0 max-w-[16ch]">
          New to <span className="italic text-red">perfumes?</span>
        </h1>
        <p className="max-w-[52ch] text-[16.5px] leading-[1.7] opacity-60 mt-5">
          Just enough to browse with confidence — no fragrance degree required.
        </p>

        {/* 1. Fragrance pyramid */}
        <section className="mt-16">
          <SectionHeading eyebrow="01 · Structure" title="Top, heart & base notes" />
          <p className="text-[15px] leading-[1.7] opacity-65 max-w-[56ch] mb-8">
            Every fragrance unfolds in three stages, like a pyramid — narrow and fleeting at the
            top, wide and lasting at the base.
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
          <SectionHeading eyebrow="02 · Vocabulary" title="Longevity, projection & sillage" />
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
          <SectionHeading eyebrow="03 · Strength" title="Concentration types" />
          <p className="text-[15px] leading-[1.7] opacity-65 max-w-[56ch] mb-8">
            More oil concentration means more intensity and longer wear — same idea, different
            volume.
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
          <SectionHeading eyebrow="04 · Categories" title="Designer, niche & local" />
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
          <p className="text-[13px] opacity-45 mb-5">Ready to find your scent?</p>
          <Link
            to="/"
            className="inline-block cursor-pointer border-0 bg-red text-white px-8 py-4 text-[14px] transition-colors hover:bg-ink"
          >
            Start exploring ⟶
          </Link>
        </div>
      </main>
    </div>
  );
}
