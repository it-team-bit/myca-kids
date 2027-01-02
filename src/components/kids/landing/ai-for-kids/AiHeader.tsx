'use client';

import { Menu } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { aiLandingMessages as m } from '@/lib/kids/messages/ai-landing';
import { kidsAiLandingHref } from '@/lib/kids/routing';
import { extractAnchorId } from '@/lib/kids/telecom-landing';

const NAV_ITEMS = [
  { id: 'overview', label: m.header.home },
  { id: 'benefits', label: m.header.about },
  { id: 'lab', label: m.header.lab },
  { id: 'faq', label: m.header.faq },
] as const;

export function AiHeader() {
  const homeHref = kidsAiLandingHref();
  const [activeId, setActiveId] = useState<string>('overview');

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const anchorId = extractAnchorId(href);
    if (!anchorId) return;
    const target = document.getElementById(anchorId);
    if (!target) return;
    event.preventDefault();
    setActiveId(anchorId);
    window.history.replaceState(null, '', href);
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="ai-header">
      <div className="ai-wrap flex min-h-[68px] items-center justify-between gap-4 py-2 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link
          href={`${homeHref}#overview`}
          onClick={(event) => handleNavClick(event, `${homeHref}#overview`)}
          aria-label={m.header.logoAlt}
          className="shrink-0 justify-self-start"
        >
          <Image
            src="/kids/figma/logo-my-communication.png"
            alt=""
            width={705}
            height={204}
            priority
            className="h-auto w-[150px] lg:w-[194px]"
            sizes="(min-width: 1024px) 194px, 150px"
          />
        </Link>

        <nav aria-label={m.header.navLabel} className="hidden items-center gap-8 lg:flex">
          {NAV_ITEMS.map((item) => {
            const href = `${homeHref}#${item.id}`;
            const isActive = activeId === item.id;
            return (
              <Link
                key={item.id}
                href={href}
                onClick={(event) => handleNavClick(event, href)}
                aria-current={isActive ? 'location' : undefined}
                className="ai-nav-link"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div aria-hidden="true" className="hidden lg:block" />

        <div className="flex items-center lg:hidden">
          <Sheet>
            <SheetTrigger
              aria-label={m.header.menuLabel}
              className="inline-flex size-12 items-center justify-center rounded-2xl text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ai-yellow-500)]"
            >
              <Menu aria-hidden="true" className="size-6" />
            </SheetTrigger>
            <SheetContent data-theme="kids" side="right" dir="rtl" className="overflow-y-auto">
              <SheetTitle>{m.header.menuLabel}</SheetTitle>
              <nav aria-label={m.header.navLabel} className="mt-4 flex flex-col gap-2">
                {NAV_ITEMS.map((item) => {
                  const href = `${homeHref}#${item.id}`;
                  return (
                    <SheetClose key={item.id} asChild>
                      <Link
                        href={href}
                        onClick={(event) => handleNavClick(event, href)}
                        className="rounded-xl px-4 py-3 text-base font-bold text-foreground hover:bg-[var(--brand-50)]"
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <svg
        className="ai-header__wave"
        viewBox="0 64 1440 42"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 0H1440V82C1390 98 1350 92 1290 78C1220 62 1180 90 1100 90C1030 90 970 100 885 97C800 94 760 76 668 98C590 112 540 66 470 82C420 94 380 92 310 84C240 78 200 106 130 102C80 98 40 62 0 66Z" />
      </svg>
    </header>
  );
}
