'use client';

import { useEffect, useState } from 'react';
import { WhatsappIcon } from '@/components/blog/whatsapp-icon';

export interface LandingFloatingActionsProps {
  ctaLabel: string;
  whatsappHref: string;
  registrationSectionId?: string;
  wrapperClassName?: string;
  ctaClassName?: string;
  whatsappBgClassName?: string;
  whatsappRingClassName?: string;
  whatsappAriaLabel?: string;
  whatsappTooltip?: string;
}

const DEFAULT_WRAPPER_CLASS =
  'fixed bottom-4 start-4 z-50 flex flex-col items-start gap-2.5 sm:bottom-5 sm:start-5 sm:flex-row sm:items-center';

export function LandingFloatingActions({
  ctaLabel,
  whatsappHref,
  registrationSectionId = 'register',
  wrapperClassName = DEFAULT_WRAPPER_CLASS,
  ctaClassName = 'telecom-btn-yellow min-h-[44px] px-4 text-xs font-extrabold shadow-lg transition-transform duration-200 hover:scale-105 sm:min-h-[48px] sm:px-5 sm:text-sm',
  whatsappBgClassName = 'bg-[#25d366] focus-visible:outline-[#25d366]',
  whatsappRingClassName = 'bg-[#25d366] animate-ping opacity-30',
  whatsappAriaLabel = 'تواصل معنا عبر واتساب',
  whatsappTooltip = 'تواصل معنا واتساب',
}: LandingFloatingActionsProps) {
  const [registrationInView, setRegistrationInView] = useState(false);

  useEffect(() => {
    const target = document.getElementById(registrationSectionId);
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setRegistrationInView(entry.isIntersecting);
        }
      },
      { rootMargin: '0px 0px -35% 0px' },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [registrationSectionId]);

  const handleRegisterClick = () => {
    document
      .getElementById(registrationSectionId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={wrapperClassName}>
      {!registrationInView && (
        <button type="button" onClick={handleRegisterClick} className={ctaClassName}>
          {ctaLabel}
        </button>
      )}

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={whatsappAriaLabel}
        className={`group relative inline-flex size-12 items-center justify-center rounded-full text-white shadow-lg transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-3 sm:size-14 ${whatsappBgClassName}`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-full ${whatsappRingClassName}`}
        />
        <WhatsappIcon aria-hidden="true" className="relative z-10 size-6 sm:size-7" />
        <span className="pointer-events-none absolute start-16 hidden whitespace-nowrap rounded-full bg-[var(--neutral-950)] px-3.5 py-1.5 text-xs font-bold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
          {whatsappTooltip}
        </span>
      </a>
    </div>
  );
}
