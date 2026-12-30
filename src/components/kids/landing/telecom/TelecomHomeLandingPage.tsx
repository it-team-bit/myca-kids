'use client';

import {
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  HelpCircle,
  Laptop,
  PlayCircle,
  Radio,
  Smartphone,
  User,
  Users,
} from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { telecomLandingMessages as m } from '@/lib/kids/messages/telecom-landing';
import {
  evaluateMiniDemo,
  extractAnchorId,
  miniDemoSelectionLine,
  type MiniDemoValidation,
  type StationNumber,
} from '@/lib/kids/telecom-landing';
import { LabFrame } from '@/components/learn/player/lab-frame';
import { CalloutBanner, RegistrationSection } from './EnrollmentAndRegistration';
import { StationFour, StationOne, StationThree, StationTwo } from './StationCards';
import { DEFAULT_TELECOM_COURSE_OFFER, type TelecomCourseOffer } from './TelecomCourseOffer';
import { TelecomFloatingActions } from './TelecomFloatingActions';
import { TelecomHeader } from './TelecomHeader';
import {
  CourseStepIcon,
  DiscoverIllustration,
  DiscoverStarDecor,
  HomeHeroIllustration,
  MiniDemoIllustration,
  TELECOM_HOME_ASSETS,
} from './TelecomHomeIllustrations';
import {
  EnvelopeMarker,
  FamilyRobotIllustration,
  HeadingSparkles,
  LightbulbIllustration,
  PhonesPairIllustration,
  PurplePhoneIllustration,
  TELECOM_ASSETS,
  TelecomTowerIllustration,
} from './TelecomIllustrations';
import './telecom.css';

const DISCOVER_BG = {
  sound: 'bg-[var(--purple-50)]',
  signal: 'bg-[var(--accent-50)]',
  devices: 'bg-[var(--mint-50)]',
  networks: 'bg-[var(--brand-50)]',
} as const;

const STEP_BADGE_BG = [
  'bg-[var(--telecom-s1)]',
  'bg-[var(--telecom-s2)]',
  'bg-[var(--telecom-s3)]',
  'bg-[var(--telecom-s4)]',
] as const;

const STATION_NODE_COLOR: Record<StationNumber, string> = {
  1: 'bg-[var(--telecom-s1)]',
  2: 'bg-[var(--telecom-s2)]',
  3: 'bg-[var(--telecom-s3)]',
  4: 'bg-[var(--telecom-s4)]',
};

const PARENT_ICONS = {
  age: Users,
  method: Laptop,
  schedule: Calendar,
} as const;

const FAQ_ICONS = {
  prior: BookOpen,
  device: Laptop,
  fit: HelpCircle,
} as const;

function StationNodeBadge({ station, completed }: { station: StationNumber; completed: boolean }) {
  return (
    <span
      aria-label={`المحطة ${station}${completed ? ' مكتملة' : ''}`}
      className={`telecom-node-ring inline-flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-[var(--neutral-950)] ${
        completed ? 'bg-[var(--accent-500)]' : STATION_NODE_COLOR[station]
      }`}
    >
      {completed ? <Check aria-hidden="true" className="size-5 stroke-[3]" /> : station}
    </span>
  );
}

interface StationRowProps {
  station: StationNumber;
  completed: boolean;
  cardPosition: 'start' | 'end';
  card: React.ReactNode;
  illustration: React.ReactNode;
}

function StationRow({ station, completed, cardPosition, card, illustration }: StationRowProps) {
  const isCardStart = cardPosition === 'start';

  return (
    <div id={`station-${station}`} className="relative scroll-mt-24">
      <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_56px_minmax(0,1fr)] lg:gap-8">
        <div className="flex min-w-0 items-start gap-4 lg:hidden">
          <div className="flex shrink-0 flex-col items-center pt-2">
            <StationNodeBadge station={station} completed={completed} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-5">
            <div className="flex min-w-0 justify-center">{illustration}</div>
            {card}
          </div>
        </div>

        <div className="hidden lg:block">{isCardStart ? card : illustration}</div>
        <div className="hidden justify-center lg:flex">
          <StationNodeBadge station={station} completed={completed} />
        </div>
        <div className="hidden lg:block">{isCardStart ? illustration : card}</div>
      </div>
    </div>
  );
}

export interface TelecomHomeLandingPageProps {
  course?: TelecomCourseOffer;
}

export function TelecomHomeLandingPage({
  course = DEFAULT_TELECOM_COURSE_OFFER,
}: TelecomHomeLandingPageProps) {
  const [sender, setSender] = useState('');
  const [path, setPath] = useState('');
  const [receiver, setReceiver] = useState('');
  const [demoResult, setDemoResult] = useState<MiniDemoValidation | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [journeyMessage, setJourneyMessage] = useState<string>(m.journey.defaultMessage);
  const [completedStations, setCompletedStations] = useState<Set<StationNumber>>(() => new Set());

  const scrollToElement = useCallback((id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const markCompleted = useCallback((station: StationNumber) => {
    setCompletedStations((prev) => {
      if (prev.has(station)) return prev;
      const next = new Set(prev);
      next.add(station);
      return next;
    });
  }, []);

  const handleSelectStation = useCallback(
    (station: StationNumber) => {
      scrollToElement(`station-${station}`);
    },
    [scrollToElement],
  );

  const handleSendMessage = useCallback(
    (nextMessage: string) => {
      setJourneyMessage(nextMessage);
      markCompleted(1);
    },
    [markCompleted],
  );

  useEffect(() => {
    const anchorId = extractAnchorId(window.location.hash);
    if (!anchorId) return;
    const target = document.getElementById(anchorId);
    if (!target) return;
    const frame = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const handleRunDemo = () => {
    setDemoResult(evaluateMiniDemo({ sender, path, receiver }));
  };

  const missingField = demoResult && !demoResult.ok ? demoResult.missingField : null;
  const demoSuccess = demoResult?.ok === true;

  return (
    <div
      data-landing-page
      data-telecom-landing
      className="flex min-h-screen flex-1 flex-col bg-[var(--telecom-page-bg)] text-foreground"
    >
      <TelecomHeader />

      <section id="overview" className="telecom-hero-surface scroll-mt-24 pb-10 pt-6 lg:pb-14 lg:pt-10">
        <div className="kids-frame kids-frame--wide grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10">
          <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-start">
            <span className="inline-flex min-h-[36px] items-center rounded-full bg-[var(--brand-200)] px-5 text-sm font-extrabold text-[var(--neutral-950)]">
              {m.home.eyebrow}
            </span>

            <h1 className="text-[length:var(--font-size-h1)] font-extrabold leading-[1.15] text-[var(--neutral-950)] lg:text-[56px]">
              {m.home.titleName}
            </h1>

            <p className="text-lg font-extrabold leading-snug sm:text-xl">
              <span className="text-[var(--neutral-950)]">{m.home.sloganLead}</span>{' '}
              <span className="text-[var(--purple-600)]">{m.home.sloganAccent}</span>
            </p>

            <p className="max-w-lg text-base font-medium leading-relaxed text-[var(--neutral-700)] lg:text-lg">
              {m.home.subtitle}
            </p>

            <div className="flex w-full flex-col gap-3 pt-2 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={() => scrollToElement('register')}
                className="telecom-btn-yellow min-h-[48px] w-full px-8 text-base sm:w-auto"
              >
                {m.home.primaryCta}
              </button>
              <button
                type="button"
                onClick={() => scrollToElement('about-course')}
                className="telecom-btn-sky min-h-[48px] w-full px-8 text-base sm:w-auto"
              >
                <PlayCircle aria-hidden="true" className="size-5" />
                {m.home.secondaryCta}
              </button>
            </div>
          </div>

          <div className="w-full">
            <HomeHeroIllustration />
          </div>
        </div>
      </section>

      <section id="benefits" className="kids-frame kids-frame--wide relative scroll-mt-24 py-12 lg:py-16">
        <div className="mb-8 text-center">
          <HeadingSparkles>
            <h2 className="text-[length:var(--font-size-h2)] font-extrabold text-[var(--neutral-950)]">
              {m.home.discoverTitle}
            </h2>
          </HeadingSparkles>
        </div>

        <DiscoverStarDecor className="telecom-star-float pointer-events-none absolute -start-2 bottom-20 hidden w-9 xl:block" />
        <DiscoverStarDecor className="telecom-star-float pointer-events-none absolute start-2 bottom-10 hidden w-5 xl:block" />
        <DiscoverStarDecor className="telecom-star-float pointer-events-none absolute -end-2 top-32 hidden w-9 xl:block" />
        <DiscoverStarDecor className="telecom-star-float pointer-events-none absolute end-2 top-44 hidden w-5 xl:block" />

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {m.home.discoverCards.map((card) => (
            <li
              key={card.id}
              className={`flex flex-col items-center justify-center gap-4 rounded-[var(--radius-2xl)] p-6 text-center shadow-xs transition-transform duration-200 hover:-translate-y-1 ${DISCOVER_BG[card.id]}`}
            >
              <DiscoverIllustration id={card.id} />
              <span className="text-lg font-extrabold text-[var(--neutral-950)]">{card.title}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="lab" className="scroll-mt-24 bg-[var(--brand-100)]/75 py-12 lg:py-16">
        <div className="kids-frame kids-frame--wide grid items-center gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="flex flex-col items-center gap-5 text-center lg:items-start lg:text-start">
            <HeadingSparkles>
              <h2 className="text-[length:var(--font-size-h2)] font-extrabold text-[var(--neutral-950)]">
                {m.home.miniDemo.title}
              </h2>
            </HeadingSparkles>

            <div className="grid w-full gap-3 sm:grid-cols-3">
              <div className="relative">
                <User
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--purple-500)]"
                />
                <select
                  aria-label={m.home.miniDemo.senderPlaceholder}
                  value={sender}
                  onChange={(event) => {
                    setSender(event.target.value);
                    setDemoResult(null);
                  }}
                  className={`min-h-[46px] w-full appearance-none rounded-full bg-card pe-9 ps-9 text-sm font-bold text-[var(--neutral-950)] shadow-xs focus:outline-none focus:ring-2 focus:ring-[var(--brand-400)] ${
                    missingField === 'sender'
                      ? 'border-2 border-[var(--telecom-wrong-border)]'
                      : 'border border-[var(--neutral-200)]'
                  }`}
                >
                  <option value="">{m.home.miniDemo.senderPlaceholder}</option>
                  {m.home.miniDemo.senderOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
              </div>

              <div className="relative">
                <Radio
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--brand-700)]"
                />
                <select
                  aria-label={m.home.miniDemo.pathPlaceholder}
                  value={path}
                  onChange={(event) => {
                    setPath(event.target.value);
                    setDemoResult(null);
                  }}
                  className={`min-h-[46px] w-full appearance-none rounded-full bg-card pe-9 ps-9 text-sm font-bold text-[var(--neutral-950)] shadow-xs focus:outline-none focus:ring-2 focus:ring-[var(--brand-400)] ${
                    missingField === 'path'
                      ? 'border-2 border-[var(--telecom-wrong-border)]'
                      : 'border border-[var(--neutral-200)]'
                  }`}
                >
                  <option value="">{m.home.miniDemo.pathPlaceholder}</option>
                  {m.home.miniDemo.pathOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
              </div>

              <div className="relative">
                <Smartphone
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--success-700)]"
                />
                <select
                  aria-label={m.home.miniDemo.receiverPlaceholder}
                  value={receiver}
                  onChange={(event) => {
                    setReceiver(event.target.value);
                    setDemoResult(null);
                  }}
                  className={`min-h-[46px] w-full appearance-none rounded-full bg-card pe-9 ps-9 text-sm font-bold text-[var(--neutral-950)] shadow-xs focus:outline-none focus:ring-2 focus:ring-[var(--brand-400)] ${
                    missingField === 'receiver'
                      ? 'border-2 border-[var(--telecom-wrong-border)]'
                      : 'border border-[var(--neutral-200)]'
                  }`}
                >
                  <option value="">{m.home.miniDemo.receiverPlaceholder}</option>
                  {m.home.miniDemo.receiverOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleRunDemo}
              className="telecom-btn-yellow min-h-[48px] w-full px-10 text-base sm:w-auto"
            >
              {m.home.miniDemo.cta}
            </button>

            {demoResult && !demoResult.ok ? (
              <p role="alert" className="text-sm font-bold text-[var(--telecom-wrong-text)]">
                {demoResult.error}
              </p>
            ) : demoResult && demoResult.ok ? (
              <p role="status" className="text-sm font-bold text-[var(--telecom-success-text)]">
                {demoResult.message}
              </p>
            ) : (
              <p className="text-xs font-medium text-[var(--neutral-700)]">{m.home.miniDemo.caption}</p>
            )}
          </div>

          <div className="w-full">
            <MiniDemoIllustration active={demoSuccess} />
            <p
              aria-live="polite"
              className="mt-3 text-center text-sm font-bold text-[var(--neutral-700)]"
            >
              {miniDemoSelectionLine({ sender, path, receiver })}
            </p>
          </div>
        </div>
      </section>

      <section id="about-course" className="kids-frame kids-frame--wide relative scroll-mt-24 py-12 lg:py-16">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <HeadingSparkles>
            <h2 className="text-[length:var(--font-size-h2)] font-extrabold text-[var(--neutral-950)]">
              {m.journey.title}
            </h2>
          </HeadingSparkles>
          <p className="max-w-xl text-sm text-muted-foreground">{m.journey.subtitle}</p>
        </div>

        <div className="mb-8 flex justify-start ps-1 lg:justify-center lg:ps-0">
          <EnvelopeMarker message={journeyMessage} />
        </div>

        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 8 600"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 start-4 top-0 h-full w-2 lg:hidden"
            fill="none"
          >
            <line
              x1="4"
              y1="0"
              x2="4"
              y2="600"
              stroke="var(--telecom-dot-line)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="1 14"
              vectorEffect="non-scaling-stroke"
              className="telecom-path-dots"
            />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 120 1200"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-1/2 top-0 hidden h-full w-28 -translate-x-1/2 lg:block"
            fill="none"
          >
            <path
              d="M 60 0 C 104 120, 104 180, 60 300 C 16 420, 16 480, 60 600 C 104 720, 104 780, 60 900 C 16 1020, 16 1080, 60 1200"
              stroke="var(--telecom-dot-line)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="1 14"
              vectorEffect="non-scaling-stroke"
              className="telecom-path-dots"
            />
            <path
              d="M 60 0 C 104 120, 104 180, 60 300 C 16 420, 16 480, 60 600 C 104 720, 104 780, 60 900 C 16 1020, 16 1080, 60 1200"
              stroke="var(--accent-500)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="1 219"
              vectorEffect="non-scaling-stroke"
              className="telecom-path-packet"
            />
          </svg>

          <div className="relative z-10 flex flex-col gap-12 lg:gap-16">
            <StationRow
              station={1}
              completed={completedStations.has(1)}
              cardPosition="start"
              card={
                <StationOne
                  message={journeyMessage}
                  completed={completedStations.has(1)}
                  onSendMessage={handleSendMessage}
                />
              }
              illustration={<PhonesPairIllustration message={journeyMessage} />}
            />

            <StationRow
              station={2}
              completed={completedStations.has(2)}
              cardPosition="end"
              card={
                <StationTwo
                  message={journeyMessage}
                  completed={completedStations.has(2)}
                  onComplete={() => markCompleted(2)}
                />
              }
              illustration={<PurplePhoneIllustration />}
            />

            <StationRow
              station={3}
              completed={completedStations.has(3)}
              cardPosition="start"
              card={<StationThree message={journeyMessage} onComplete={() => markCompleted(3)} />}
              illustration={<TelecomTowerIllustration />}
            />

            <StationRow
              station={4}
              completed={completedStations.has(4)}
              cardPosition="end"
              card={<StationFour onComplete={() => markCompleted(4)} />}
              illustration={<LightbulbIllustration />}
            />
          </div>
        </div>

        <CalloutBanner
          completedStations={completedStations}
          onGoToStation={handleSelectStation}
          onGoToRegistration={() => scrollToElement('register')}
        />
      </section>

      <section
        id="brick-fax-lab"
        className="scroll-mt-24 bg-[var(--brand-100)]/60 py-12 lg:py-16"
      >
        <div className="kids-frame kids-frame--wide flex flex-col gap-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="inline-flex min-h-[32px] items-center rounded-full bg-[var(--brand-200)] px-4 text-xs font-extrabold text-[var(--neutral-950)]">
              {m.home.brickFaxLab.badge}
            </span>
            <HeadingSparkles>
              <h2 className="text-[length:var(--font-size-h2)] font-extrabold text-[var(--neutral-950)]">
                {m.home.brickFaxLab.title}
              </h2>
            </HeadingSparkles>
            <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
              {m.home.brickFaxLab.subtitle}
            </p>
          </div>

          <div className="flex h-[760px] flex-col overflow-hidden rounded-[var(--radius-2xl)] border border-[var(--neutral-200)] bg-card p-3 shadow-sm sm:h-[820px] sm:p-4 lg:h-[800px]">
            <LabFrame
              src="/labs/brick-fax-lab.html"
              title={m.home.brickFaxLab.iframeTitle}
              labels={{
                fullscreen: m.home.brickFaxLab.fullscreen,
                exitFullscreen: m.home.brickFaxLab.exitFullscreen,
              }}
            />
          </div>
        </div>
      </section>

      <section id="plan" className="kids-frame kids-frame--wide scroll-mt-24 py-12 lg:py-16">
        <div className="mb-10 text-center">
          <HeadingSparkles>
            <h2 className="text-[length:var(--font-size-h2)] font-extrabold text-[var(--neutral-950)]">
              {m.home.courseStepsTitle}
            </h2>
          </HeadingSparkles>
        </div>

        <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {m.home.courseSteps.map((step, index) => (
            <li key={step.id} className="relative flex flex-col items-center gap-3 text-center">
              <div className="relative flex items-center justify-center">
                <CourseStepIcon id={step.id} />
                <span
                  className={`absolute -start-2 -top-1 inline-flex size-8 items-center justify-center rounded-full text-xs font-extrabold text-[var(--neutral-950)] shadow-xs ${STEP_BADGE_BG[index]}`}
                >
                  {index + 1}
                </span>
              </div>
              {index < m.home.courseSteps.length - 1 && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 96 28"
                  className="pointer-events-none absolute -end-4 top-14 hidden w-24 -translate-x-1/2 lg:block"
                  fill="none"
                >
                  <path
                    d={index % 2 === 0 ? 'M4 8Q48 28 92 8' : 'M4 20Q48 0 92 20'}
                    stroke="var(--brand-300)"
                    strokeWidth="3"
                    strokeDasharray="6 7"
                    strokeLinecap="round"
                  />
                </svg>
              )}
              <span className="text-lg font-extrabold text-[var(--neutral-950)]">{step.title}</span>
            </li>
          ))}
        </ol>
      </section>

      <section id="tracks" className="kids-frame kids-frame--wide scroll-mt-24 py-10 lg:py-14">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-start">
            <HeadingSparkles>
              <h2 className="text-[length:var(--font-size-h2)] font-extrabold text-[var(--neutral-950)]">
                {m.home.parents.title}
              </h2>
            </HeadingSparkles>
            <p className="text-sm text-muted-foreground md:text-base">{m.home.parents.subtitle}</p>

            <div className="telecom-card w-full divide-y divide-[var(--neutral-100)] text-start">
              {m.home.parents.rows.map((row) => {
                const Icon = PARENT_ICONS[row.id];
                return (
                  <div key={row.id} className="flex items-center justify-between gap-4 px-5 py-4">
                    <span className="inline-flex items-center gap-3 text-sm font-bold text-[var(--neutral-950)]">
                      <Icon aria-hidden="true" className="size-5 shrink-0 text-[var(--brand-600)]" />
                      {row.label}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">{row.value}</span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollToElement('register')}
              className="telecom-btn-sky mt-1 min-h-[46px] px-8 text-sm"
            >
              {m.home.parents.cta}
            </button>
          </div>

          <div className="w-full">
            <FamilyRobotIllustration />
          </div>
        </div>
      </section>

      <section id="faq" className="kids-frame scroll-mt-24 py-10 lg:py-14">
        <div className="mb-8 text-center">
          <HeadingSparkles>
            <h2 className="text-[length:var(--font-size-h2)] font-extrabold text-[var(--neutral-950)]">
              {m.home.faqTitle}
            </h2>
          </HeadingSparkles>
        </div>

        <div className="mx-auto flex max-w-4xl flex-col gap-3">
          {m.home.faqItems.map((item) => {
            const Icon = FAQ_ICONS[item.id];
            const isOpen = openFaqId === item.id;
            return (
              <div
                key={item.id}
                className={
                  isOpen
                    ? 'overflow-hidden rounded-2xl border border-[var(--brand-300)] bg-card shadow-sm transition-colors'
                    : 'overflow-hidden rounded-2xl border border-[var(--neutral-200)] bg-card shadow-xs transition-colors'
                }
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                  className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-3 text-start focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
                >
                  <span className="inline-flex items-center gap-3 text-base font-extrabold text-[var(--neutral-950)]">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--purple-50)] text-[var(--purple-600)]">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    {item.question}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`size-5 shrink-0 text-muted-foreground transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-5 pb-5 ps-[68px] text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="kids-frame kids-frame--wide pb-8 pt-2 lg:pb-12">
        <div
          dir="ltr"
          className="relative mx-auto max-w-5xl overflow-hidden rounded-[36px] bg-gradient-to-b from-[var(--brand-500)] to-[var(--brand-800)] px-6 py-10 text-center text-white shadow-lg sm:rounded-[48px] md:px-12 md:py-12"
        >
          <Image
            src={TELECOM_HOME_ASSETS.cloud.src}
            alt=""
            width={TELECOM_HOME_ASSETS.cloud.width}
            height={TELECOM_HOME_ASSETS.cloud.height}
            sizes="120px"
            className="telecom-cloud-drift pointer-events-none absolute left-[6%] top-[14%] hidden h-auto w-24 opacity-95 sm:block"
          />
          <Image
            src={TELECOM_HOME_ASSETS.cloudSmall.src}
            alt=""
            width={TELECOM_HOME_ASSETS.cloudSmall.width}
            height={TELECOM_HOME_ASSETS.cloudSmall.height}
            sizes="90px"
            className="telecom-cloud-drift-slow pointer-events-none absolute bottom-[12%] right-[1%] hidden h-auto w-20 opacity-95 md:block"
          />
          <Image
            src={TELECOM_ASSETS.bannerBushesWide.src}
            alt=""
            width={TELECOM_ASSETS.bannerBushesWide.width}
            height={TELECOM_ASSETS.bannerBushesWide.height}
            sizes="260px"
            className="pointer-events-none absolute bottom-0 left-0 h-auto w-44 sm:w-56 md:w-64"
          />
          <Image
            src={TELECOM_ASSETS.bannerBushSmall.src}
            alt=""
            width={TELECOM_ASSETS.bannerBushSmall.width}
            height={TELECOM_ASSETS.bannerBushSmall.height}
            sizes="110px"
            className="pointer-events-none absolute bottom-0 right-[22%] hidden h-auto w-24 md:block"
          />
          <Image
            src={TELECOM_ASSETS.wavingRobot.src}
            alt=""
            width={TELECOM_ASSETS.wavingRobot.width}
            height={TELECOM_ASSETS.wavingRobot.height}
            sizes="220px"
            className="telecom-robot-float pointer-events-none absolute bottom-0 right-[3%] hidden h-auto w-44 md:block lg:w-52"
          />

          <div dir="rtl" className="relative z-10 mx-auto flex max-w-xl flex-col items-center gap-5 md:pe-20">
            <h2 className="text-2xl font-extrabold leading-snug text-white sm:text-3xl lg:text-4xl">
              {m.home.bottomCta.title}
            </h2>
            <button
              type="button"
              onClick={() => scrollToElement('register')}
              className="telecom-btn-yellow min-h-[48px] px-10 text-base shadow-md"
            >
              {m.home.bottomCta.cta}
            </button>
          </div>
        </div>
      </section>

      <RegistrationSection course={course} />

      <TelecomFloatingActions />
    </div>
  );
}
