import { Info, LogOut, Type } from 'lucide-react';
import type { FontSize } from '../types';
import { ResilientImage } from './ResilientImage';

interface ProfileSettingsPageProps {
  fontSize: FontSize;
  onChangeFontSize: (size: FontSize) => void;
  onRequestLogOut: () => void;
}

const FONT_SIZE_OPTIONS: Array<{ value: FontSize; label: string }> = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

export function ProfileSettingsPage({
  fontSize,
  onChangeFontSize,
  onRequestLogOut,
}: ProfileSettingsPageProps) {
  return (
    <div className="flex h-full flex-col bg-transparent">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 flex h-[60px] shrink-0 items-center px-4 pt-1">
        <h1 className="text-[1.42rem] font-semibold tracking-[-0.025em] text-[#F4F1EA]">
          Profile / Settings
        </h1>
      </header>

      <main className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-4 pb-28 pt-2">
        {/* Section A: Profile Info Card */}
        <section
          aria-label="Profile information"
          className="vela-glass-card flex items-center gap-4 rounded-[28px] p-5"
        >
          <div className="h-[64px] w-[64px] shrink-0 overflow-hidden rounded-full ring-2 ring-[#F4F1EA]/25 shadow-md">
            <ResilientImage
              src="/src/assets/images/profile_avatar_1796655471992.jpg"
              alt="Maya Lin profile avatar"
              fallbackKind="avatar"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[1.12rem] font-semibold tracking-[-0.015em] text-[#F4F1EA]">
              Maya Lin
            </h2>
            <p className="mt-0.5 truncate text-[0.86rem] text-[#A8A39A]">
              maya.lin@vela.app
            </p>
          </div>
        </section>

        {/* Section B: Settings List */}
        <section aria-label="App settings" className="space-y-4">
          <div className="vela-glass-card space-y-3 rounded-[28px] p-3.5">
            {/* 1. Change Font Size */}
            <div className="rounded-[22px] border border-white/[0.06] bg-white/[0.03] p-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05] text-[#D8D3C9]">
                  <Type className="h-[17px] w-[17px] stroke-[1.9]" />
                </span>
                <span className="text-[0.92rem] font-semibold text-[#F4F1EA]">
                  Change Font Size
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label="Font size"
                className="mt-3.5 grid grid-cols-3 gap-1.5 rounded-full border border-white/[0.06] bg-[#0B1316]/90 p-1"
              >
                {FONT_SIZE_OPTIONS.map((option) => {
                  const isActive = fontSize === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => onChangeFontSize(option.value)}
                      className={`flex h-[38px] items-center justify-center rounded-full text-[0.84rem] font-semibold transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F4F1EA] ${
                        isActive
                          ? 'bg-[#F4F1EA] text-[#062326] shadow-xs'
                          : 'text-[#B8B3AA] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. App Version */}
            <div className="flex min-h-[56px] items-center justify-between rounded-full border border-white/[0.06] bg-white/[0.03] px-3.5 py-2">
              <span className="flex items-center gap-3 text-[0.91rem] font-medium text-[#F4F1EA]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05] text-[#D8D3C9]">
                  <Info className="h-[17px] w-[17px] stroke-[1.9]" />
                </span>
                <span>App Version</span>
              </span>
              <span className="pr-2 text-[0.88rem] font-medium text-[#A8A39A] tabular-nums">
                1.0.0
              </span>
            </div>
          </div>

          {/* 3. Log Out */}
          <button
            type="button"
            onClick={onRequestLogOut}
            className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border border-[#FB7185]/30 bg-[#FB7185]/12 px-5 text-[0.92rem] font-semibold text-[#FFE4E8] transition-all hover:bg-[#FB7185]/20 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB7185]"
          >
            <LogOut className="h-[18px] w-[18px] stroke-[2] text-[#FDA4AF]" />
            <span>Log Out</span>
          </button>
        </section>
      </main>
    </div>
  );
}
