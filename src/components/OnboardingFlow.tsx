import { useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { ResilientImage, type FallbackKind } from './ResilientImage';

interface OnboardingFlowProps {
  onComplete: (enableNotifications: boolean) => void;
}

interface SlideConfig {
  id: string;
  headline: string;
  subtext: string;
  imageSrc: string;
  imageAlt: string;
  fallbackKind: FallbackKind;
  primaryLabel: string;
  secondaryLabel?: string;
}

const SLIDES: SlideConfig[] = [
  {
    id: 'welcome',
    headline: 'Bring calm to your day',
    subtext:
      'Capture tasks in seconds, group them into clear lists, and move through your day with ease.',
    imageSrc: '/src/assets/images/onboarding_tasks_1796655468321.jpg',
    imageAlt: 'Minimalist checklist illustration with checkmarks and a small potted plant',
    fallbackKind: 'tasks',
    primaryLabel: 'Get Started',
  },
  {
    id: 'clarity',
    headline: 'Focus with reminders and priorities',
    subtext:
      'Set timely reminders and clear priority levels so important tasks never slip through the cracks.',
    imageSrc: '/src/assets/images/onboarding_reminders_1796655470637.jpg',
    imageAlt: 'Minimalist alarm clock, priority ribbon, and calendar tiles illustration',
    fallbackKind: 'reminders',
    primaryLabel: 'Continue',
  },
  {
    id: 'notifications',
    headline: 'Never miss a reminder',
    subtext:
      'Enable gentle notifications so we can nudge you right when a scheduled task is due.',
    imageSrc: '/src/assets/images/onboarding_notifications_1796655471731.jpg',
    imageAlt: 'Minimalist notification bell with gentle chime arcs illustration',
    fallbackKind: 'notifications',
    primaryLabel: 'Enable Notifications',
    secondaryLabel: 'Maybe Later',
  },
];

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  const slide = SLIDES[step];

  const goToStep = (nextStep: number) => {
    if (nextStep < 0 || nextStep >= SLIDES.length || nextStep === step) return;
    setDirection(nextStep > step ? 1 : -1);
    setStep(nextStep);
  };

  const handlePrimaryAction = () => {
    if (step < SLIDES.length - 1) {
      goToStep(step + 1);
    } else {
      onComplete(true);
    }
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -50 && step < SLIDES.length - 1) {
      goToStep(step + 1);
    } else if (info.offset.x > 50 && step > 0) {
      goToStep(step - 1);
    }
  };

  return (
    <div className="vela-app-canvas flex h-full w-full flex-col justify-between px-6 pb-8 pt-8 select-none">
      {/* Top wordmark & skip */}
      <div className="flex items-center justify-between">
        <span className="text-[1rem] font-semibold tracking-[-0.02em] text-[#F4F1EA]">
          Vela
        </span>
        {step < SLIDES.length - 1 ? (
          <button
            type="button"
            onClick={() => onComplete(false)}
            className="min-h-[44px] rounded-full px-3 text-[0.86rem] font-medium text-[#B8CECE] transition-all hover:text-[#F4F1EA] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]/60"
          >
            Skip
          </button>
        ) : (
          <div className="h-[44px]" aria-hidden="true" />
        )}
      </div>

      {/* Swipeable full-screen slide content */}
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={slide.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -48 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={handleDragEnd}
            className="flex w-full flex-col items-center text-center cursor-grab active:cursor-grabbing"
          >
            {/* Luminous frosted sage-mist card housing the clean spot illustration */}
            <div className="mb-8 flex w-full max-w-[276px] items-center justify-center rounded-[30px] bg-gradient-to-b from-[#DFECEC] via-[#D0E0E0] to-[#C2D5D5] p-4 shadow-[0_20px_44px_-14px_rgba(2,14,16,0.6)] ring-1 ring-[#F4F1EA]/30">
              <ResilientImage
                src={slide.imageSrc}
                alt={slide.imageAlt}
                fallbackKind={slide.fallbackKind}
                blendMultiply
                className="aspect-[4/3] w-full object-contain"
              />
            </div>

            <h1 className="max-w-[300px] text-[1.6rem] font-semibold leading-[1.2] tracking-[-0.025em] text-[#F4F1EA] [text-wrap:balance]">
              {slide.headline}
            </h1>

            <p className="mt-3.5 max-w-[300px] text-[0.93rem] font-normal leading-relaxed text-[#A8BABA]">
              {slide.subtext}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom progress indicators & CTAs */}
      <div className="flex flex-col items-center gap-6">
        {/* 3 progress dots */}
        <div
          className="flex items-center gap-2"
          role="tablist"
          aria-label="Onboarding progress"
        >
          {SLIDES.map((item, idx) => {
            const isActive = idx === step;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Step ${idx + 1} of ${SLIDES.length}`}
                onClick={() => goToStep(idx)}
                className="flex h-8 items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]/60"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    isActive ? 'w-7 bg-[#F4F1EA]' : 'w-2 bg-[#F4F1EA]/25 hover:bg-[#F4F1EA]/45'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Action stack */}
        <div className="flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="flex h-[54px] w-full items-center justify-center rounded-full bg-[#F4F1EA] px-6 text-[0.95rem] font-semibold text-[#062326] shadow-[0_14px_30px_-8px_rgba(2,14,16,0.55)] transition-all hover:bg-[#EAE5DB] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]"
          >
            {slide.primaryLabel}
          </button>

          {slide.secondaryLabel ? (
            <button
              type="button"
              onClick={() => onComplete(false)}
              className="flex h-[46px] w-full items-center justify-center rounded-full text-[0.9rem] font-medium text-[#B8CECE] transition-all hover:bg-white/[0.06] hover:text-[#F4F1EA] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]/60"
            >
              {slide.secondaryLabel}
            </button>
          ) : (
            <div className="h-[46px]" aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  );
}
