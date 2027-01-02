'use client';

import {
  LandingCheckoutStep,
  type LandingCheckoutRegistrant,
  type LandingCheckoutStepProps,
} from '../shared/LandingCheckoutStep';

export type TelecomCheckoutRegistrant = LandingCheckoutRegistrant;
export type TelecomCheckoutStepProps = Pick<
  LandingCheckoutStepProps,
  'registrant' | 'onEditDetails'
>;

export function TelecomCheckoutStep({ registrant, onEditDetails }: TelecomCheckoutStepProps) {
  return (
    <LandingCheckoutStep
      registrant={registrant}
      onEditDetails={onEditDetails}
      otpInputId="telecom-otp-code"
      submitButtonClassName="telecom-btn-yellow min-h-[48px] w-full text-sm disabled:opacity-60"
    />
  );
}
