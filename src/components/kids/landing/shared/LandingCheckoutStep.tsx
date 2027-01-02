'use client';

import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, CheckCircle2, KeyRound, RefreshCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CheckoutPanel } from '@/components/checkout/CheckoutPanel';
import { Alert, Spinner } from '@/components/ui';
import {
  isApiError,
  requestLoginCode,
  signInWithCode,
  signUpWithPasswordSetup,
} from '@/lib/api';
import { clientHttp } from '@/lib/api/http';
import { telecomLandingMessages as m } from '@/lib/kids/messages/telecom-landing';
import { splitName } from '@/lib/landing/registration';
import { clearSignupPrefill, sessionStore } from '@/lib/landing/signupPrefill';
import { meQueryKey, useInvalidateMe, useMe } from '@/lib/session';

export interface LandingCheckoutRegistrant {
  parentName: string;
  email: string;
  phone: string;
}

export interface LandingCheckoutStepProps {
  registrant: LandingCheckoutRegistrant;
  onEditDetails: () => void;
  otpInputId?: string;
  submitButtonClassName?: string;
}

type AuthPhase = 'preparing' | 'otp' | 'ready';

function isEmailAlreadyTakenError(error: unknown): boolean {
  if (!isApiError(error)) return false;
  if (error.status === 409) return true;
  if (error.code && /email/i.test(error.code)) return true;
  const emailErrors = error.fieldErrors?.email;
  return Array.isArray(emailErrors) && emailErrors.length > 0;
}

export function LandingCheckoutStep({
  registrant,
  onEditDetails,
  otpInputId = 'landing-otp-code',
  submitButtonClassName = 'telecom-btn-yellow min-h-[48px] w-full text-sm disabled:opacity-60',
}: LandingCheckoutStepProps) {
  const { data: me, isPending: meLoading } = useMe();
  const invalidateMe = useInvalidateMe();
  const queryClient = useQueryClient();

  const [phase, setPhase] = useState<AuthPhase>('preparing');
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpBusy, setOtpBusy] = useState(false);
  const [resentNotice, setResentNotice] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (meLoading || me) return;
    if (startedRef.current) return;
    startedRef.current = true;

    let cancelled = false;

    async function prepareAccount() {
      const { firstName, lastName } = splitName(registrant.parentName);
      try {
        const created = await signUpWithPasswordSetup(
          clientHttp,
          {
            email: registrant.email,
            phone: registrant.phone,
            firstName,
            lastName: lastName ?? '',
          },
          { deferWelcome: true },
        );
        if (created.signedIn) {
          clearSignupPrefill(sessionStore());
          await queryClient.refetchQueries({ queryKey: meQueryKey });
        } else {
          await invalidateMe();
        }
        if (!cancelled) setPhase('ready');
      } catch (error: unknown) {
        if (cancelled) return;
        if (isEmailAlreadyTakenError(error)) {
          await requestLoginCode(clientHttp, registrant.email).catch(() => undefined);
          if (!cancelled) setPhase('otp');
          return;
        }
        setPhase('ready');
      }
    }

    void prepareAccount();
    return () => {
      cancelled = true;
    };
  }, [me, meLoading, registrant.email, registrant.parentName, registrant.phone, invalidateMe, queryClient]);

  const handleVerifyOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = otpCode.replace(/\D/g, '').slice(0, 6);
    if (cleaned.length !== 6) {
      setOtpError(m.registration.otpInvalid);
      return;
    }

    setOtpBusy(true);
    setOtpError(null);
    try {
      await signInWithCode(clientHttp, { email: registrant.email, code: cleaned });
      await invalidateMe();
      setPhase('ready');
    } catch {
      setOtpError(m.registration.otpInvalid);
    } finally {
      setOtpBusy(false);
    }
  };

  const handleResendOtp = async () => {
    setResentNotice(false);
    setOtpError(null);
    await requestLoginCode(clientHttp, registrant.email).catch(() => undefined);
    setResentNotice(true);
  };

  const effectivePhase: AuthPhase = me ? 'ready' : phase;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl bg-[var(--brand-50)] p-4">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[var(--success-700)]" />
          <div className="flex flex-col gap-1">
            <h3 className="text-base font-extrabold text-[var(--neutral-950)]">
              {m.registration.paymentTitle}
            </h3>
            <p className="text-xs leading-relaxed text-[var(--neutral-700)]">
              {m.registration.paymentSubtitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onEditDetails}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--brand-200)] bg-card px-3.5 text-xs font-bold text-[var(--brand-800)] transition-colors hover:bg-[var(--brand-100)]"
        >
          <ArrowRight aria-hidden="true" className="size-3.5" />
          {m.registration.editDetails}
        </button>
      </div>

      {effectivePhase === 'preparing' ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--neutral-200)] bg-card p-6 text-center">
          <Spinner size="md" />
          <p className="text-sm font-bold text-[var(--neutral-800)]">جارٍ تجهيز خيارات الدفع...</p>
        </div>
      ) : effectivePhase === 'otp' ? (
        <form
          onSubmit={(event) => void handleVerifyOtp(event)}
          noValidate
          className="flex flex-col gap-4 rounded-2xl border border-[var(--brand-200)] bg-card p-5 shadow-xs"
        >
          <div className="flex items-start gap-2.5">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-50)] text-[var(--brand-700)]">
              <KeyRound aria-hidden="true" className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <h4 className="text-base font-extrabold text-[var(--neutral-950)]">
                {m.registration.otpTitle}
              </h4>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {m.registration.otpSubtitle(registrant.email)}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={otpInputId} className="text-sm font-bold text-[var(--neutral-950)]">
              {m.registration.otpLabel}
            </label>
            <input
              id={otpInputId}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              dir="ltr"
              value={otpCode}
              onChange={(event) => {
                setOtpCode(event.target.value.replace(/\D/g, '').slice(0, 6));
                setOtpError(null);
              }}
              placeholder="000000"
              className="min-h-[48px] rounded-full border border-[var(--neutral-300)] bg-[var(--neutral-50)] px-4 text-center text-lg font-extrabold tracking-[0.35em] text-[var(--neutral-950)] focus:border-[var(--brand-600)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-200)]"
            />
          </div>

          {otpError && (
            <Alert variant="danger" title="تنبيه">
              {otpError}
            </Alert>
          )}

          {resentNotice && (
            <p role="status" className="text-xs font-bold text-[var(--success-700)]">
              {m.registration.otpResent}
            </p>
          )}

          <button type="submit" disabled={otpBusy} className={submitButtonClassName}>
            {otpBusy ? m.registration.otpVerifying : m.registration.otpSubmit}
          </button>

          <button
            type="button"
            onClick={() => void handleResendOtp()}
            className="inline-flex items-center justify-center gap-1.5 self-center text-xs font-bold text-[var(--brand-700)] hover:underline"
          >
            <RefreshCw aria-hidden="true" className="size-3.5" />
            {m.registration.otpResend}
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-[var(--neutral-200)] bg-card p-4 sm:p-5">
          <CheckoutPanel tabbyReturn={null} stacked showCoupon={false} />
        </div>
      )}
    </div>
  );
}
