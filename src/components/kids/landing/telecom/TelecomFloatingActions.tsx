'use client';

import { usePathname } from 'next/navigation';
import { telecomLandingMessages as m } from '@/lib/kids/messages/telecom-landing';
import { buildTelecomWhatsAppHref } from '@/lib/kids/telecom-landing';
import { LandingFloatingActions } from '../shared/LandingFloatingActions';

export function TelecomFloatingActions() {
  const pathname = usePathname() || '/kids/landing/telecom';
  const whatsappHref = buildTelecomWhatsAppHref({ pagePath: pathname });

  return (
    <LandingFloatingActions
      ctaLabel={m.home.primaryCta}
      whatsappHref={whatsappHref}
      wrapperClassName="fixed bottom-4 start-4 z-50 flex flex-col items-start gap-2.5 sm:bottom-5 sm:start-5 sm:flex-row sm:items-center"
      whatsappBgClassName="bg-[var(--telecom-wa)] focus-visible:outline-[var(--telecom-wa)]"
      whatsappRingClassName="telecom-wa-ring bg-[var(--telecom-wa)]"
    />
  );
}
