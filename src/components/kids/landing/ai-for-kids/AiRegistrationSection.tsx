'use client';

import { Calendar, Check, Laptop, ShieldCheck, Users } from 'lucide-react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AcceptedPayments } from '@/components/checkout/AcceptedPayments';
import { TabbyPricePromo } from '@/components/checkout/TabbySnippet';
import { Spinner } from '@/components/ui';
import { useCart } from '@/lib/cart';
import { ApproximatePriceNote, Price } from '@/lib/currency';
import { normalizeLandingPhone } from '@/lib/kids/ai-landing';
import { DEFAULT_AI_COURSE_OFFER, type KidsLandingCourseOffer } from '@/lib/kids/landing-course';
import {
  createRegistrationEventId,
  trackLandingRegistrationSuccess,
} from '@/lib/kids/landing-tracking';
import { aiLandingMessages as m } from '@/lib/kids/messages/ai-landing';
import { telecomLeadRequestSchema } from '@/lib/kids/telecom-lead';
import { rememberLandingPay } from '@/lib/landing/payOnPage';
import { splitName } from '@/lib/landing/registration';
import { sessionStore, writeSignupPrefill } from '@/lib/landing/signupPrefill';
import type { LandingCheckoutRegistrant } from '../shared/LandingCheckoutStep';

const LandingCheckoutStep = dynamic(
  () => import('../shared/LandingCheckoutStep').then((mod) => mod.LandingCheckoutStep),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[220px] items-center justify-center">
        <Spinner size="md" />
      </div>
    ),
  },
);

interface AiFieldErrors {
  parentName?: string;
  email?: string;
  phone?: string;
  childName?: string;
  childAge?: string;
  consent?: string;
}

export interface AiRegistrationSectionProps {
  course?: KidsLandingCourseOffer;
}

const FACT_ICONS = {
  age: Users,
  method: Laptop,
  schedule: Calendar,
} as const;

function readUtmParams(): { utmSource: string; utmMedium: string; utmCampaign: string } {
  if (typeof window === 'undefined') {
    return { utmSource: '', utmMedium: '', utmCampaign: '' };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: params.get('utm_source') ?? '',
    utmMedium: params.get('utm_medium') ?? '',
    utmCampaign: params.get('utm_campaign') ?? '',
  };
}

export function AiRegistrationSection({
  course = DEFAULT_AI_COURSE_OFFER,
}: AiRegistrationSectionProps) {
  const pathname = usePathname() || '/kids/landing/ai-for-kids';
  const cart = useCart();

  const [step, setStep] = useState<'form' | 'checkout'>('form');
  const [parentName, setParentName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState<number | null>(null);
  const [consent, setConsent] = useState(true);
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<AiFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [registrant, setRegistrant] = useState<LandingCheckoutRegistrant | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: AiFieldErrors = {};

    const trimmedParent = parentName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const normalizedPhone = normalizeLandingPhone(phone);
    const trimmedChild = childName.trim();

    if (trimmedParent.length < 2) nextErrors.parentName = m.registration.errors.parentName;
    if (!trimmedEmail) {
      nextErrors.email = m.registration.errors.emailMissing;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      nextErrors.email = m.registration.errors.emailInvalid;
    }
    if (!phone.trim()) {
      nextErrors.phone = m.registration.errors.phoneMissing;
    } else if (!/^\+\d{8,15}$/.test(normalizedPhone)) {
      nextErrors.phone = m.registration.errors.phoneInvalid;
    }
    if (trimmedChild.length < 2) nextErrors.childName = m.registration.errors.childName;
    if (!childAge || childAge < 6 || childAge > 12) nextErrors.childAge = m.registration.errors.childAge;
    if (!consent) nextErrors.consent = m.registration.errors.consent;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const utm = readUtmParams();
    const payload = {
      parentName: trimmedParent,
      email: trimmedEmail,
      phone: normalizedPhone,
      childName: trimmedChild,
      childAge: childAge ?? 8,
      courseSlug: course.slug,
      courseTitle: course.title,
      contactConsent: consent,
      landingPage: pathname,
      utmSource: utm.utmSource,
      utmMedium: utm.utmMedium,
      utmCampaign: utm.utmCampaign,
      website,
    };

    const parsed = telecomLeadRequestSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors({ phone: m.registration.errors.phoneInvalid });
      return;
    }

    setErrors({});
    setSubmitting(true);

    let eventId = createRegistrationEventId();
    try {
      const response = await fetch('/api/kids/ai-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      if (response.ok) {
        const result = (await response.json().catch(() => null)) as { submissionId?: string } | null;
        if (result?.submissionId) eventId = result.submissionId;
      }
    } catch {
      eventId = createRegistrationEventId();
    }

    trackLandingRegistrationSuccess({
      id: eventId,
      courseSlug: course.slug,
      courseName: course.title,
    });

    const { firstName, lastName } = splitName(trimmedParent);
    writeSignupPrefill(sessionStore(), {
      firstName,
      lastName: lastName ?? '',
      email: trimmedEmail,
      phone: normalizedPhone,
    });
    rememberLandingPay('course');

    if (course.id) {
      cart.addItem({
        type: 'course',
        id: course.id,
        slug: course.slug,
        title: course.title,
        thumbnailUrl: course.thumbnailUrl,
      });
    }

    setRegistrant({
      parentName: trimmedParent,
      email: trimmedEmail,
      phone: normalizedPhone,
    });
    setSubmitting(false);
    setStep('checkout');
  };

  return (
    <section id="register" className="ai-sec scroll-mt-24" aria-labelledby="ai-reg-title">
      <div className="ai-wrap">
        <div className="ai-title">
          <svg className="ai-spark" viewBox="0 0 36 48" aria-hidden="true">
            <path d="M30 14 22 4M24 25 6 20M27 35l-13 8" />
          </svg>
          <h2 id="ai-reg-title">{m.registration.title}</h2>
          <svg className="ai-spark ai-spark--end" viewBox="0 0 36 48" aria-hidden="true">
            <path d="M30 14 22 4M24 25 6 20M27 35l-13 8" />
          </svg>
        </div>

        <div className="grid overflow-hidden rounded-[28px] bg-white shadow-[0_8px_28px_rgb(16_91_133_/_0.1)] lg:grid-cols-[minmax(0,748fr)_minmax(0,516fr)] lg:rounded-[40px]">
          <div className="p-5 sm:p-9">
            <div
              role="tablist"
              aria-label={m.registration.title}
              className="mb-6 grid grid-cols-2 rounded-full bg-[var(--ai-bg-2)] p-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={step === 'form'}
                onClick={() => setStep('form')}
                className={
                  step === 'form'
                    ? 'min-h-[46px] rounded-full bg-white px-2 text-sm font-extrabold text-[var(--ai-text-brand)] shadow-xs transition-colors sm:text-base'
                    : 'min-h-[46px] rounded-full px-2 text-sm font-extrabold text-[var(--ai-text-secondary)] transition-colors hover:text-[var(--ai-text-brand)] sm:text-base'
                }
              >
                {m.registration.stepOneTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={step === 'checkout'}
                disabled={!registrant}
                onClick={() => {
                  if (registrant) setStep('checkout');
                }}
                className={
                  step === 'checkout'
                    ? 'min-h-[46px] rounded-full bg-white px-2 text-sm font-extrabold text-[var(--ai-text-brand)] shadow-xs transition-colors sm:text-base'
                    : 'min-h-[46px] rounded-full px-2 text-sm font-extrabold text-[var(--ai-text-secondary)] transition-colors disabled:opacity-50 sm:text-base'
                }
              >
                {m.registration.stepTwoTab}
              </button>
            </div>

            {step === 'checkout' && registrant ? (
              <LandingCheckoutStep
                registrant={registrant}
                onEditDetails={() => setStep('form')}
                otpInputId="ai-otp-code"
                submitButtonClassName="ai-btn ai-btn--primary min-h-[48px] w-full text-sm disabled:opacity-60"
              />
            ) : (
              <form
                onSubmit={(event) => void handleSubmit(event)}
                noValidate
                className="grid gap-x-4 gap-y-5 sm:grid-cols-2"
              >
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                  className="hidden"
                />

                <div className="flex flex-col gap-1">
                  <label htmlFor="ai-parent-name" className="font-extrabold text-[var(--ai-text-primary)]">
                    {m.registration.parentNameLabel}
                  </label>
                  <input
                    id="ai-parent-name"
                    type="text"
                    autoComplete="name"
                    maxLength={60}
                    value={parentName}
                    onChange={(event) => {
                      setParentName(event.target.value);
                      if (errors.parentName) setErrors((prev) => ({ ...prev, parentName: undefined }));
                    }}
                    placeholder={m.registration.parentNamePlaceholder}
                    aria-invalid={Boolean(errors.parentName)}
                    className={`h-[52px] w-full rounded-full border-[1.5px] bg-white px-5 font-semibold text-[var(--ai-text-primary)] transition-colors focus:border-[var(--ai-bg-inverse)] focus:outline-none ${
                      errors.parentName ? 'border-2 border-[var(--ai-error)]' : 'border-[var(--ai-blue-200)]'
                    }`}
                  />
                  {errors.parentName && (
                    <p className="mt-1 text-sm font-bold text-[var(--ai-error)]">{errors.parentName}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="ai-email" className="font-extrabold text-[var(--ai-text-primary)]">
                    {m.registration.emailLabel}
                  </label>
                  <input
                    id="ai-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    dir="ltr"
                    maxLength={120}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder={m.registration.emailPlaceholder}
                    aria-invalid={Boolean(errors.email)}
                    className={`h-[52px] w-full rounded-full border-[1.5px] bg-white px-5 text-right font-semibold text-[var(--ai-text-primary)] transition-colors focus:border-[var(--ai-bg-inverse)] focus:outline-none ${
                      errors.email ? 'border-2 border-[var(--ai-error)]' : 'border-[var(--ai-blue-200)]'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm font-bold text-[var(--ai-error)]">{errors.email}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="ai-phone" className="font-extrabold text-[var(--ai-text-primary)]">
                    {m.registration.phoneLabel}{' '}
                    <small className="text-sm font-semibold text-[var(--ai-text-secondary)]">
                      {m.registration.phoneHint}
                    </small>
                  </label>
                  <input
                    id="ai-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    maxLength={24}
                    value={phone}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder={m.registration.phonePlaceholder}
                    aria-invalid={Boolean(errors.phone)}
                    className={`h-[52px] w-full rounded-full border-[1.5px] bg-white px-5 text-right font-semibold text-[var(--ai-text-primary)] transition-colors focus:border-[var(--ai-bg-inverse)] focus:outline-none ${
                      errors.phone ? 'border-2 border-[var(--ai-error)]' : 'border-[var(--ai-blue-200)]'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-sm font-bold text-[var(--ai-error)]">{errors.phone}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="ai-child-name" className="font-extrabold text-[var(--ai-text-primary)]">
                    {m.registration.childNameLabel}{' '}
                    <small className="text-sm font-semibold text-[var(--ai-text-secondary)]">
                      {m.registration.childNameHint}
                    </small>
                  </label>
                  <input
                    id="ai-child-name"
                    type="text"
                    autoComplete="off"
                    maxLength={40}
                    value={childName}
                    onChange={(event) => {
                      setChildName(event.target.value);
                      if (errors.childName) setErrors((prev) => ({ ...prev, childName: undefined }));
                    }}
                    placeholder={m.registration.childNamePlaceholder}
                    aria-invalid={Boolean(errors.childName)}
                    className={`h-[52px] w-full rounded-full border-[1.5px] bg-white px-5 font-semibold text-[var(--ai-text-primary)] transition-colors focus:border-[var(--ai-bg-inverse)] focus:outline-none ${
                      errors.childName ? 'border-2 border-[var(--ai-error)]' : 'border-[var(--ai-blue-200)]'
                    }`}
                  />
                  {errors.childName && (
                    <p className="mt-1 text-sm font-bold text-[var(--ai-error)]">{errors.childName}</p>
                  )}
                </div>

                <fieldset className="sm:col-span-2">
                  <legend className="mb-2 font-extrabold text-[var(--ai-text-primary)]">
                    {m.registration.childAgeLabel}
                  </legend>
                  <div className="grid grid-cols-7 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                    {m.registration.ages.map((age) => {
                      const selected = childAge === age;
                      return (
                        <button
                          key={age}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setChildAge(age);
                            if (errors.childAge) setErrors((prev) => ({ ...prev, childAge: undefined }));
                          }}
                          className={
                            selected
                              ? 'inline-flex h-[46px] w-full scale-105 items-center justify-center rounded-full border-[1.5px] border-[var(--ai-bg-inverse)] bg-[var(--ai-bg-inverse)] font-extrabold text-white transition-transform sm:size-[50px]'
                              : `inline-flex h-[46px] w-full items-center justify-center rounded-full border-[1.5px] bg-white font-extrabold text-[var(--ai-text-primary)] transition-all hover:-translate-y-0.5 hover:border-[var(--ai-bg-inverse)] sm:size-[50px] ${
                                  errors.childAge ? 'border-[var(--ai-error)]' : 'border-[var(--ai-blue-200)]'
                                }`
                          }
                        >
                          {age}
                        </button>
                      );
                    })}
                  </div>
                  {errors.childAge && (
                    <p className="mt-1.5 text-sm font-bold text-[var(--ai-error)]">{errors.childAge}</p>
                  )}
                </fieldset>

                <div className="sm:col-span-2">
                  <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 font-semibold text-[var(--ai-text-primary)]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(event) => {
                        setConsent(event.target.checked);
                        if (errors.consent) setErrors((prev) => ({ ...prev, consent: undefined }));
                      }}
                      className="size-6 shrink-0 cursor-pointer accent-[var(--ai-bg-inverse)]"
                    />
                    <span>{m.registration.consentLabel}</span>
                  </label>
                  {errors.consent && (
                    <p className="mt-1 text-sm font-bold text-[var(--ai-error)]">{errors.consent}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="ai-btn ai-btn--primary w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[230px]"
                  >
                    {submitting ? m.registration.submitting : m.registration.submit}
                  </button>
                  <p className="flex flex-1 items-center gap-2 text-sm text-[var(--ai-text-secondary)]">
                    <ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-[var(--ai-ok)]" />
                    <span>{m.registration.privacyNote}</span>
                  </p>
                </div>
              </form>
            )}
          </div>

          <aside
            aria-label={m.registration.courseSummaryLabel}
            className="grid content-start gap-6 bg-[var(--ai-blue-soft)] p-5 sm:p-9"
          >
            <div className="grid justify-items-center gap-2 rounded-3xl border-[1.5px] border-[var(--ai-blue-200)] bg-white p-6 text-center">
              <p className="text-sm font-extrabold text-[var(--ai-text-brand)]">{m.registration.priceHeading}</p>
              <h3 className="text-lg font-extrabold text-[var(--ai-text-primary)]">{course.title}</h3>
              <Price
                money={course.price}
                lang="ar"
                className="text-[32px] font-extrabold leading-normal text-[var(--ai-text-brand)]"
              />
              <ApproximatePriceNote lang="ar" />
              <div className="mt-1 w-full">
                <TabbyPricePromo price={course.price} />
              </div>
            </div>

            <dl className="m-0 rounded-3xl bg-white px-4 py-2">
              {m.registration.facts.map((fact) => {
                const Icon = FACT_ICONS[fact.id];
                return (
                  <div
                    key={fact.id}
                    className="flex min-h-[44px] items-center justify-between gap-3 border-t border-[var(--ai-border-subtle)] py-1.5 text-sm first:border-t-0"
                  >
                    <dt className="flex items-center gap-2 whitespace-nowrap font-extrabold text-[var(--ai-text-primary)]">
                      <Icon aria-hidden="true" className="size-5 shrink-0 text-[var(--ai-text-brand)]" />
                      {fact.label}
                    </dt>
                    <dd className="m-0 text-end text-[var(--ai-text-secondary)]">{fact.value}</dd>
                  </div>
                );
              })}
            </dl>

            <div>
              <h3 className="text-lg font-extrabold text-[var(--ai-text-primary)]">
                {m.registration.featuresTitle}
              </h3>
              <ul className="mt-2 grid gap-2">
                {m.registration.features.map((feature) => (
                  <li key={feature} className="flex gap-2 text-sm text-[var(--ai-text-primary)]">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[var(--ai-bg-inverse)] text-white">
                      <Check aria-hidden="true" className="size-3.5 stroke-[3]" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <AcceptedPayments className="justify-center" />
          </aside>
        </div>
      </div>
    </section>
  );
}
