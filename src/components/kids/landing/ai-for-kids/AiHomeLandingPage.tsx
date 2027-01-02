'use client';

import { ChevronDown, Cpu } from 'lucide-react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AI_LANDING_ASSETS_BASE, buildAiWhatsAppHref } from '@/lib/kids/ai-landing';
import { DEFAULT_AI_COURSE_OFFER, type KidsLandingCourseOffer } from '@/lib/kids/landing-course';
import { aiLandingMessages as m } from '@/lib/kids/messages/ai-landing';
import { LandingFloatingActions } from '../shared/LandingFloatingActions';
import { AiHeader } from './AiHeader';
import { AiHeroScene } from './AiHeroScene';
import { AiInteractiveLab } from './AiInteractiveLab';
import { AiRegistrationSection } from './AiRegistrationSection';
import './ai-landing.css';

function SparkPair({
  children,
  light = false,
  start = false,
}: {
  children: React.ReactNode;
  light?: boolean;
  start?: boolean;
}) {
  return (
    <div className={`ai-title${light ? ' ai-title--light' : ''}${start ? ' ai-title--start' : ''}`}>
      <svg className="ai-spark" viewBox="0 0 36 48" aria-hidden="true">
        <path d="M30 14 22 4M24 25 6 20M27 35l-13 8" />
      </svg>
      {children}
      {!start && (
        <svg className="ai-spark ai-spark--end" viewBox="0 0 36 48" aria-hidden="true">
          <path d="M30 14 22 4M24 25 6 20M27 35l-13 8" />
        </svg>
      )}
    </div>
  );
}

function FeatureCardArt({ id }: { id: (typeof m.about.cards)[number]['id'] }) {
  if (id === 'vision') {
    return (
      <div className="ai-fcard__art">
        <svg className="ai-rays-top" viewBox="0 0 76 32" aria-hidden="true">
          <path d="M6 14l8 14M38 4v18M70 14l-8 14" />
        </svg>
        <Image
          src={`${AI_LANDING_ASSETS_BASE}/card-vision.webp`}
          alt=""
          width={357}
          height={216}
          sizes="140px"
          className="ai-blink h-auto"
        />
      </div>
    );
  }
  if (id === 'patterns') {
    return (
      <div className="ai-fcard__art">
        <Image
          src={`${AI_LANDING_ASSETS_BASE}/card-patterns.webp`}
          alt=""
          width={490}
          height={307}
          sizes="180px"
          className="ai-tilt h-auto"
        />
      </div>
    );
  }
  if (id === 'create') {
    return (
      <div className="ai-fcard__art">
        <svg className="inset-0 h-[140px] w-[220px]" viewBox="0 0 220 140" aria-hidden="true">
          <path
            className="ai-star"
            d="M15 2l3.800 8 8.800 1.100-6.500 6 1.700 8.700L15 21.500l-7.800 4.300 1.700-8.700-6.500-6L11.200 10Z"
            transform="translate(44 28)"
          />
          <path
            className="ai-star"
            d="M15 2l3.800 8 8.800 1.100-6.500 6 1.700 8.700L15 21.500l-7.800 4.300 1.700-8.700-6.500-6L11.200 10Z"
            transform="translate(14 62) scale(.6)"
          />
          <path className="ai-swoosh" pathLength={1} d="M24 124C34 100 60 84 100 84" />
        </svg>
        <Image
          src={`${AI_LANDING_ASSETS_BASE}/card-create.webp`}
          alt=""
          width={324}
          height={333}
          sizes="120px"
          className="ai-write h-auto"
        />
      </div>
    );
  }
  return (
    <div className="ai-fcard__art">
      <svg className="ai-rays-side ai-rays-side--l" viewBox="0 0 30 50" aria-hidden="true">
        <path d="M26 8 12 4M24 24H6M26 40 12 46" />
      </svg>
      <svg className="ai-rays-side ai-rays-side--r" viewBox="0 0 30 50" aria-hidden="true">
        <path d="M26 8 12 4M24 24H6M26 40 12 46" />
      </svg>
      <Image
        src={`${AI_LANDING_ASSETS_BASE}/card-mindful.webp`}
        alt=""
        width={308}
        height={344}
        sizes="120px"
        className="ai-beat h-auto"
      />
    </div>
  );
}

const STEP_ART = {
  observe: { src: `${AI_LANDING_ASSETS_BASE}/step-observe.webp`, width: 343, height: 199 },
  experiment: { src: `${AI_LANDING_ASSETS_BASE}/step-experiment.webp`, width: 177, height: 252 },
  create: { src: `${AI_LANDING_ASSETS_BASE}/step-create.webp`, width: 189, height: 258 },
} as const;

export interface AiHomeLandingPageProps {
  course?: KidsLandingCourseOffer;
}

export function AiHomeLandingPage({ course = DEFAULT_AI_COURSE_OFFER }: AiHomeLandingPageProps) {
  const pathname = usePathname() || '/kids/landing/ai-for-kids';
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      data-landing-page
      data-ai-landing
      className="flex min-h-screen flex-1 flex-col"
    >
      <AiHeader />

      <section id="overview" className="ai-hero scroll-mt-24" aria-labelledby="ai-hero-title">
        <div className="ai-hero__row">
          <div className="ai-hero__copy">
            <p className="ai-badge">
              <Cpu aria-hidden="true" className="size-7 stroke-[1.6]" />
              {m.hero.badge}
            </p>

            <h1 id="ai-hero-title" aria-label={m.hero.titleAriaLabel}>
              <span aria-hidden="true">{m.hero.titleLine1Words.join(' ')}</span>
              <span aria-hidden="true" className="text-[var(--ai-pink-600)]">
                {m.hero.titleLine2Words.join(' ')}
              </span>
            </h1>

            <p className="ai-hero__lead">
              {m.hero.leadLine1}
              <br />
              {m.hero.leadLine2}
            </p>

            <div className="ai-hero__cta">
              <button
                type="button"
                onClick={() => scrollToSection('benefits')}
                className="ai-btn ai-btn--primary"
              >
                {m.hero.primaryCta}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('lab')}
                className="ai-btn ai-btn--line"
              >
                {m.hero.secondaryCta}
              </button>
            </div>
          </div>
        </div>

        <AiHeroScene />

        <svg
          className="ai-hero__wave"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 0C70 14 80 60 220 56C340 53 400 40 530 44C680 49 760 62 900 40C1050 16 1130 30 1240 14C1330 2 1390 10 1440 22V80H0Z" />
        </svg>
      </section>

      <section id="benefits" className="ai-sec scroll-mt-24" aria-labelledby="ai-about-title">
        <div className="ai-wrap">
          <SparkPair>
            <h2 id="ai-about-title">{m.about.title}</h2>
          </SparkPair>

          <ul className="ai-fcards">
            {m.about.cards.map((card) => (
              <li key={card.id} className={`ai-fcard ai-fcard--${card.tone}`}>
                <FeatureCardArt id={card.id} />
                <h3>{card.title}</h3>
                <svg className="ai-underline" viewBox="0 0 80 10" aria-hidden="true">
                  <path d="M3 7C22 2 50 1 77 4" />
                </svg>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="lab" className="ai-lab-sec scroll-mt-24" aria-labelledby="ai-lab-title">
        <svg
          className="ai-lab-sec__wave"
          viewBox="0 0 1440 42"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 0C70 0 100 34 200 26C290 18 340 20 420 28C560 42 640 20 760 26C900 34 960 34 1080 20C1220 4 1340 6 1440 30V42H0Z" />
        </svg>
        <svg
          className="ai-lab-sec__wave ai-lab-sec__wave--end"
          viewBox="0 514 1440 42"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 514H1440V528C1360 556 1250 550 1120 542C960 532 860 550 720 552C560 556 480 534 330 542C190 550 90 548 0 516Z" />
        </svg>

        <div className="ai-wrap relative">
          <SparkPair light>
            <h2 id="ai-lab-title">{m.lab.title}</h2>
          </SparkPair>
          <AiInteractiveLab />
        </div>
      </section>

      <section id="plan" className="ai-sec scroll-mt-24" aria-labelledby="ai-steps-title">
        <div className="ai-wrap">
          <SparkPair>
            <h2 id="ai-steps-title">{m.steps.title}</h2>
          </SparkPair>

          <ol className="ai-steps">
            {m.steps.items.map((step, index) => {
              const art = STEP_ART[step.id];
              const delayStyle = { '--step-delay': `${index * 1.1}s` } as React.CSSProperties;
              return (
                <li key={step.id} className="contents">
                  <div className="ai-step">
                    <div className={`ai-step__pill ai-step__pill--${step.tone}`}>
                      <span className="ai-step__num" style={delayStyle}>
                        {step.number}
                      </span>
                      <h3 className="text-2xl font-extrabold text-[var(--ai-text-primary)]">{step.title}</h3>
                      <Image
                        src={art.src}
                        alt=""
                        width={art.width}
                        height={art.height}
                        sizes="120px"
                        style={delayStyle}
                        className={`ai-step__art ai-step__art--${step.id} h-auto`}
                      />
                    </div>
                    <p className="text-lg text-[var(--ai-text-secondary)]">
                      {step.line1}
                      <br />
                      {step.line2}
                    </p>
                  </div>

                  {index < m.steps.items.length - 1 && (
                    <div className="ai-link-path" aria-hidden="true">
                      <svg viewBox="0 0 150 60">
                        <path d="M4 20C40 0 60 14 76 34S120 56 146 40" />
                      </svg>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <AiRegistrationSection course={course} />

      <section
        id="faq"
        className="scroll-mt-24 px-3 pt-4 sm:px-8 sm:pt-7"
        aria-labelledby="ai-faq-title"
      >
        <div className="ai-pcard">
          <Image
            src={`${AI_LANDING_ASSETS_BASE}/parents-shelf.webp`}
            alt=""
            width={1075}
            height={475}
            sizes="(max-width: 820px) 100vw, 46vw"
            className="ai-pcard__shelf"
          />
          <Image
            src={`${AI_LANDING_ASSETS_BASE}/parents-mom-kid.webp`}
            alt={m.faq.momAlt}
            width={802}
            height={473}
            sizes="(max-width: 820px) 86vw, 33vw"
            className="ai-pcard__mom"
          />
          <svg className="ai-pcard__rays" viewBox="0 0 56 56" aria-hidden="true">
            <path d="M8 20 4 4M24 30 38 12M30 46l20-6" />
          </svg>

          <div className="grid w-full gap-3 md:w-[min(614px,50%)]">
            <SparkPair start>
              <h2 id="ai-faq-title" className="text-[clamp(22px,2.3vw,32px)]">
                {m.faq.title}
              </h2>
            </SparkPair>

            {m.faq.items.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="rounded-[28px] bg-white shadow-[var(--ai-shadow)]">
                  <h3 className="text-[17px]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`ai-faq-${item.id}`}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-[28px] px-6 py-2 text-start font-extrabold text-[var(--ai-text-primary)]"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`size-5 shrink-0 text-[var(--ai-text-brand)] transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div id={`ai-faq-${item.id}`} className="px-6 pb-4 text-sm leading-relaxed text-[var(--ai-text-secondary)]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ai-bottom-cta" aria-label={m.bottomBrand.sectionLabel}>
        <svg
          className="ai-bottom-cta__wave"
          viewBox="0 0 1440 40"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 30C90 4 180 0 300 14C460 34 560 2 720 8C860 14 930 34 1080 20C1220 6 1340 0 1440 24V226H0Z" />
        </svg>

        <div className="ai-wrap ai-bottom-cta__inner">
          <Image
            src={`${AI_LANDING_ASSETS_BASE}/cta-robot.webp`}
            alt=""
            width={417}
            height={354}
            sizes="195px"
            className="ai-bottom-cta__bot"
          />
          <div className="relative z-10 flex flex-col items-center gap-3 text-center">
            <Image
              src="/kids/figma/logo-my-communication.png"
              alt=""
              width={705}
              height={204}
              sizes="240px"
              className="h-auto w-[190px] sm:w-[240px]"
            />
            <p className="text-base font-extrabold text-white/95 sm:text-xl">
              {m.bottomBrand.companyName}
            </p>
          </div>
        </div>
      </section>
      <LandingFloatingActions
        ctaLabel={m.floating.registerCta}
        whatsappHref={buildAiWhatsAppHref({ pagePath: pathname })}
        ctaClassName="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--ai-yellow-500)] px-4 text-xs font-extrabold text-[var(--ai-on-yellow)] shadow-lg transition-transform duration-200 hover:scale-105 sm:min-h-[48px] sm:px-5 sm:text-sm"
        whatsappBgClassName="bg-[var(--ai-wa)] focus-visible:outline-[var(--ai-wa)]"
        whatsappRingClassName="bg-[var(--ai-wa)] animate-ping opacity-30"
        whatsappAriaLabel={m.floating.whatsappAriaLabel}
        whatsappTooltip={m.floating.whatsappTooltip}
      />
    </div>
  );
}
