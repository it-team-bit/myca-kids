'use client';

import { Check } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import {
  AI_LAB_PICTURES,
  AI_LAB_THINKING_MS,
  AI_LAB_TRAINING_BUTTERFLIES,
  AI_LAB_TRAINING_LEAVES,
  AI_LANDING_ASSETS_BASE,
  nextAiLabPictureIndex,
} from '@/lib/kids/ai-landing';
import { aiLandingMessages as m } from '@/lib/kids/messages/ai-landing';

type LabState = 'idle' | 'thinking' | 'result';

export function AiInteractiveLab() {
  const [pictureIndex, setPictureIndex] = useState(0);
  const [labState, setLabState] = useState<LabState>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const current = AI_LAB_PICTURES[pictureIndex] ?? AI_LAB_PICTURES[0];

  const handleAction = () => {
    if (labState === 'thinking') return;
    if (labState === 'result') {
      setPictureIndex((prev) => nextAiLabPictureIndex(prev));
      setLabState('idle');
      return;
    }

    setLabState('thinking');
    timerRef.current = setTimeout(() => {
      setLabState('result');
      timerRef.current = null;
    }, AI_LAB_THINKING_MS);
  };

  const isButterflyMatch = labState === 'result' && current.kind === 'butterfly';
  const isLeafMatch = labState === 'result' && current.kind === 'leaf';

  const buttonLabel =
    labState === 'thinking'
      ? m.lab.thinkingButton
      : labState === 'result'
        ? m.lab.nextButton
        : m.lab.tryButton;

  return (
    <div className="ai-lab-box" data-state={labState} data-kind={current.kind}>
      <div className="ai-lab-row">
        <div className="grid w-full justify-items-center gap-3 lg:w-auto lg:justify-items-stretch">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
            <span className="ai-ex-label ai-ex-label--butterfly">{m.lab.butterfliesLabel}</span>
            <div className={`ai-ex-tiles${isButterflyMatch ? ' ai-ex-tiles--match' : ''}`}>
              {AI_LAB_TRAINING_BUTTERFLIES.map((tile) => (
                <span key={tile.id} className="ai-ex-tile">
                  <Image
                    src={tile.src}
                    alt=""
                    width={tile.width}
                    height={tile.height}
                    sizes="64px"
                    className="h-14 w-16 object-contain"
                  />
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
            <span className="ai-ex-label ai-ex-label--leaf">{m.lab.leavesLabel}</span>
            <div className={`ai-ex-tiles${isLeafMatch ? ' ai-ex-tiles--match' : ''}`}>
              {AI_LAB_TRAINING_LEAVES.map((tile) => (
                <span key={tile.id} className="ai-ex-tile">
                  <Image
                    src={tile.src}
                    alt=""
                    width={tile.width}
                    height={tile.height}
                    sizes="64px"
                    className="h-14 w-16 object-contain"
                  />
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="ai-flow" aria-hidden="true">
          <i style={{ background: '#36bbe8', '--delay': '0s' } as React.CSSProperties} />
          <i style={{ background: '#915dfa', '--delay': '0.12s' } as React.CSSProperties} />
          <i style={{ background: '#ffd538', '--delay': '0.24s' } as React.CSSProperties} />
        </div>

        <div className="ai-lab-brain">
          <Image
            src={`${AI_LANDING_ASSETS_BASE}/lab-brain.webp`}
            alt=""
            width={442}
            height={378}
            sizes="200px"
            className="h-auto w-full"
          />
        </div>

        <div className="ai-flow ai-flow--out" aria-hidden="true">
          <i style={{ background: '#078ac9', '--delay': '0s' } as React.CSSProperties} />
          <i style={{ background: '#ffd538', '--delay': '0.12s' } as React.CSSProperties} />
          <i style={{ background: '#ee71ab', '--delay': '0.24s' } as React.CSSProperties} />
          <svg
            viewBox="0 0 22 24"
            className="absolute -left-4 w-[22px] fill-[var(--ai-purple)] stroke-[var(--ai-purple)] stroke-[3]"
          >
            <path d="M20 2v20L3 12Z" strokeLinejoin="round" />
          </svg>
        </div>

        <div className="grid min-w-[200px] justify-items-center gap-4">
          <div className="ai-lab-tile">
            <span className="ai-lab-tag">
              {labState === 'result' ? (
                <>
                  <Check aria-hidden="true" className="size-5 stroke-[2.5]" />
                  {current.name}
                </>
              ) : labState === 'thinking' ? (
                m.lab.thinkingTag
              ) : (
                m.lab.idleTag
              )}
            </span>
            <Image
              key={current.id}
              src={current.src}
              alt={m.lab.imageAlt}
              width={current.width}
              height={current.height}
              sizes="140px"
              style={{ transform: `rotate(${current.turn}deg)` }}
              className="h-[104px] w-[134px] object-contain transition-transform duration-300"
            />
          </div>

          <button
            type="button"
            onClick={handleAction}
            aria-disabled={labState === 'thinking'}
            className={
              labState === 'thinking'
                ? 'ai-btn cursor-progress border-2 border-[var(--ai-blue-200)] bg-white text-[var(--ai-text-brand)]'
                : 'ai-btn ai-btn--primary'
            }
          >
            {buttonLabel}
          </button>
        </div>
      </div>

      <p
        aria-live="polite"
        className="mx-auto mt-3 min-h-[3.5em] max-w-[640px] text-center font-semibold text-[var(--ai-text-secondary)]"
      >
        {labState === 'result' ? (
          <>
            {m.lab.resultLine1(current.name)}
            <br className="hidden sm:inline" /> {m.lab.resultLine2}
          </>
        ) : (
          <>
            {m.lab.introLine1}
            <br className="hidden sm:inline" /> {m.lab.introLine2}
          </>
        )}
      </p>
    </div>
  );
}
