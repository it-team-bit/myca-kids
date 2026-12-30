'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { WhatsappIcon } from '@/components/blog/whatsapp-icon';
import {
  buildTelecomWhatsAppHref,
  FLOATS_REVEAL_AFTER,
  pageScrollProgress,
  TELECOM_LAUNCHER_OFFSET_Y,
} from '@/lib/kids/telecom-landing';
import { telecomLandingMessages as m } from '@/lib/kids/messages/telecom-landing';
import { sendToRelay } from '@/lib/relay/identity';

const REGISTRATION_SECTION_ID = 'register';
const PHONE_QUERY = '(max-width: 639px)';

export function TelecomFloatingActions() {
  const pathname = usePathname() || '/kids/landing/telecom';
  const whatsappHref = buildTelecomWhatsAppHref({ pagePath: pathname });
  const [registrationInView, setRegistrationInView] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const target = document.getElementById(REGISTRATION_SECTION_ID);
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
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.telecomFloats = '';
    return () => {
      delete root.dataset.telecomFloats;
      delete root.dataset.telecomFloatsReady;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (revealed) root.dataset.telecomFloatsReady = '';
    else delete root.dataset.telecomFloatsReady;
  }, [revealed]);

  useEffect(() => {
    if (revealed) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const progress = pageScrollProgress(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
      if (progress >= FLOATS_REVEAL_AFTER) setRevealed(true);
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [revealed]);

  useEffect(() => {
    const phone = window.matchMedia(PHONE_QUERY);
    const place = () => {
      // The widget mirrors `position` for RTL, so "left" is the start (right) corner here.
      sendToRelay(
        'setAppearance',
        phone.matches
          ? { position: 'left', offsetX: 20, offsetY: TELECOM_LAUNCHER_OFFSET_Y }
          : {},
      );
    };

    place();
    phone.addEventListener('change', place);
    return () => {
      phone.removeEventListener('change', place);
      sendToRelay('setAppearance', {});
    };
  }, []);

  const handleRegisterClick = () => {
    document
      .getElementById(REGISTRATION_SECTION_ID)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="fixed bottom-5 start-5 z-50 flex flex-col-reverse items-start gap-2 sm:flex-row sm:items-center sm:gap-2.5">
      {!registrationInView && (
        <button
          type="button"
          onClick={handleRegisterClick}
          className="telecom-btn-yellow telecom-float-cta font-extrabold shadow-lg transition-transform duration-200 hover:scale-105"
        >
          {m.home.primaryCta}
        </button>
      )}

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل معنا عبر واتساب"
        data-telecom-float-late=""
        className="group relative inline-flex size-11 items-center justify-center rounded-full bg-[var(--telecom-wa)] text-white shadow-lg transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--telecom-wa)] sm:size-14"
      >
        <span
          aria-hidden="true"
          className="telecom-wa-ring pointer-events-none absolute inset-0 rounded-full bg-[var(--telecom-wa)]"
        />
        <WhatsappIcon aria-hidden="true" className="relative z-10 size-5 sm:size-7" />
        <span className="pointer-events-none absolute start-16 hidden whitespace-nowrap rounded-full bg-[var(--neutral-950)] px-3.5 py-1.5 text-xs font-bold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
          تواصل معنا واتساب
        </span>
      </a>
    </div>
  );
}
