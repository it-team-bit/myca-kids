'use client';

import { useRef, useSyncExternalStore } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import type { LearnLabels } from './labels';

const noSubscribe = () => () => undefined;

function subscribeFullscreen(onChange: () => void) {
  document.addEventListener('fullscreenchange', onChange);
  return () => document.removeEventListener('fullscreenchange', onChange);
}

export function LabFrame({
  src,
  title,
  labels,
}: {
  src: string;
  title: string;
  labels: Pick<LearnLabels['lesson'], 'fullscreen' | 'exitFullscreen'>;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canFullscreen = useSyncExternalStore(noSubscribe, () => document.fullscreenEnabled === true, () => false);
  const isFullscreen = useSyncExternalStore(
    subscribeFullscreen,
    () => document.fullscreenElement === rootRef.current,
    () => false,
  );

  const toggle = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    rootRef.current?.requestFullscreen().catch(() => undefined);
  };

  return (
    <div ref={rootRef} className="flex min-h-[22rem] flex-1 flex-col gap-2 bg-background">
      {canFullscreen && (
        <div className="flex shrink-0 justify-end">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isFullscreen ? <Minimize className="size-4" aria-hidden /> : <Maximize className="size-4" aria-hidden />}
            {isFullscreen ? labels.exitFullscreen : labels.fullscreen}
          </button>
        </div>
      )}
      <iframe
        src={src}
        title={title}
        loading="lazy"
        allow="fullscreen"
        allowFullScreen
        className="min-h-0 w-full flex-1 rounded-2xl border border-border"
      />
    </div>
  );
}
