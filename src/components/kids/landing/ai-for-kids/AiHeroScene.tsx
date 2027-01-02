'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { AI_LANDING_ASSETS_BASE } from '@/lib/kids/ai-landing';
import { aiLandingMessages as m } from '@/lib/kids/messages/ai-landing';

const ORBIT_PATH =
  'M39.300 112.500C-38 80.900-2.900 35.200 158.900 12.700C320.600-9.800 454.200-7 580.700 59.800C707.300 126.600 644 126.600 566.700 170.200';

const TWINKLE_STARS = [
  { cx: 216.6, cy: 169.9, r: 8, fill: '#ffe266', d: '0.00s' },
  { cx: 235.5, cy: 229.0, r: 6, fill: '#ffec8a', d: '3.47s' },
  { cx: 327.7, cy: 278.9, r: 8, fill: '#ffda49', d: '2.94s' },
  { cx: 431.7, cy: 162.2, r: 6, fill: '#ffd1a6', d: '2.41s' },
  { cx: 436.6, cy: 117.2, r: 6, fill: '#7ed6f4', d: '1.88s' },
  { cx: 660.2, cy: 122.1, r: 7, fill: '#ffe266', d: '1.35s' },
  { cx: 651.1, cy: 155.1, r: 6, fill: '#fbc5df', d: '0.82s' },
  { cx: 799.5, cy: 269.0, r: 8, fill: '#ffda49', d: '0.29s' },
  { cx: 836.7, cy: 236.7, r: 5, fill: '#fbc5df', d: '3.76s' },
  { cx: 867.0, cy: 276.8, r: 6, fill: '#ffffff', d: '3.23s' },
  { cx: 805.1, cy: 322.5, r: 7, fill: '#ffe266', d: '2.70s' },
  { cx: 828.3, cy: 373.1, r: 7, fill: '#ffe266', d: '2.17s' },
  { cx: 194.8, cy: 220.5, r: 4, fill: '#ffe266', d: '1.64s' },
  { cx: 287.6, cy: 313.3, r: 4, fill: '#7ed6f4', d: '1.11s' },
] as const;

export function AiHeroScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = sceneRef.current;
    if (!element) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        setPaused(!entry.isIntersecting);
      }
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sceneRef}
      className={`ai-scene${paused ? ' is-paused' : ''}`}
      role="img"
      aria-label={m.hero.sceneAriaLabel}
    >
      <div className="ai-scene__plate" style={{ left: '0%', top: '-1.86%', width: '100%' }}>
        <Image
          src={`${AI_LANDING_ASSETS_BASE}/hero-plate.webp`}
          alt=""
          width={1320}
          height={800}
          priority
          sizes="(max-width: 820px) 114vw, 65vw"
        />
      </div>

      <svg className="ai-scene__fx" viewBox="0 66 928 538" aria-hidden="true">
        <path className="ai-orbit" transform="translate(235 154)" d={ORBIT_PATH} />
        <g transform="translate(235 154)">
          <circle className="ai-signal" r="8" fill="#ffda49">
            <animateMotion dur="4s" repeatCount="indefinite" path={ORBIT_PATH} />
          </circle>
          <circle className="ai-signal" r="7" fill="#f285b9">
            <animateMotion dur="4s" begin="-2s" repeatCount="indefinite" path={ORBIT_PATH} />
          </circle>
        </g>
      </svg>

      <div className="ai-breathe" style={{ left: '41.67%', top: '20.87%', width: '34.09%' }}>
        <Image
          src={`${AI_LANDING_ASSETS_BASE}/hero-brain.webp`}
          alt=""
          width={450}
          height={292}
          priority
          sizes="(max-width: 820px) 40vw, 24vw"
        />
      </div>

      <svg className="ai-scene__fx" viewBox="0 66 928 538" aria-hidden="true">
        <path
          className="ai-orbit ai-orbit--front"
          transform="translate(273 240)"
          d="M0 0C8.400 40.800 92.800 47.800 131.500 52M416.300 54.800C472.500 52 535.800 40.800 541.400 9.800"
        />
        {TWINKLE_STARS.map((star, index) => (
          <circle
            key={index}
            className="ai-twinkle"
            style={{ '--d': star.d } as React.CSSProperties}
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill={star.fill}
          />
        ))}
      </svg>

      <div style={{ left: '31.07%', top: '11.34%', width: '13.87%' }}>
        <div className="ai-bob">
          <Image
            src={`${AI_LANDING_ASSETS_BASE}/hero-bubble-cat.webp`}
            alt=""
            width={183}
            height={166}
            sizes="14vw"
          />
        </div>
      </div>

      <div style={{ left: '52.28%', top: '5.07%', width: '13.18%' }}>
        <div className="ai-bob ai-bob--b">
          <Image
            src={`${AI_LANDING_ASSETS_BASE}/hero-bubble-butterfly.webp`}
            alt=""
            width={174}
            height={138}
            sizes="14vw"
          />
        </div>
      </div>

      <div style={{ left: '75.16%', top: '14.48%', width: '13.34%' }}>
        <div className="ai-bob ai-bob--c">
          <Image
            src={`${AI_LANDING_ASSETS_BASE}/hero-bubble-leaf.webp`}
            alt=""
            width={176}
            height={161}
            sizes="14vw"
          />
        </div>
      </div>

      <div style={{ left: '33.34%', top: '55.52%', width: '30.15%' }}>
        <Image
          src={`${AI_LANDING_ASSETS_BASE}/hero-desk.webp`}
          alt=""
          width={398}
          height={248}
          sizes="30vw"
        />
      </div>

      <div className="ai-nod" style={{ left: '30.39%', top: '45.19%', width: '18.10%' }}>
        <Image
          src={`${AI_LANDING_ASSETS_BASE}/hero-robot.webp`}
          alt=""
          width={239}
          height={168}
          sizes="18vw"
        />
      </div>

      <div className="ai-breathe ai-breathe--s" style={{ left: '63.87%', top: '51.34%', width: '21.37%' }}>
        <Image
          src={`${AI_LANDING_ASSETS_BASE}/hero-scanner.webp`}
          alt=""
          width={282}
          height={242}
          sizes="22vw"
        />
        <i aria-hidden="true" className="ai-scan" />
      </div>

      <div className="ai-nudge" style={{ left: '60.16%', top: '64.80%', width: '7.95%' }}>
        <Image
          src={`${AI_LANDING_ASSETS_BASE}/hero-arrow.webp`}
          alt=""
          width={105}
          height={81}
          sizes="8vw"
        />
      </div>

      <div className="ai-sway" style={{ left: '7.50%', top: '36.56%', width: '22.65%' }}>
        <Image
          src={`${AI_LANDING_ASSETS_BASE}/hero-kid.webp`}
          alt=""
          width={299}
          height={384}
          priority
          sizes="22vw"
        />
      </div>
    </div>
  );
}
