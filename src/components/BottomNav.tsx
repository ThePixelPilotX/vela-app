import { Home, Plus, User } from 'lucide-react';
import type { ActiveTab } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenAddTask: () => void;
}

export function BottomNav({ activeTab, onSelectTab, onOpenAddTask }: BottomNavProps) {
  return (
    <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-30 px-4 pb-3.5 pt-2">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto grid h-[62px] grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-full border border-[#F4F1EA]/[0.10] bg-[#071B1E]/72 px-2 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur-md"
      >
        {/* Home Tab */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className={`flex h-[46px] w-full items-center justify-center gap-2 rounded-full px-4 text-[0.86rem] font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA] ${
            activeTab === 'home'
              ? 'bg-[#F4F1EA] text-[#062326] shadow-xs'
              : 'bg-[#F4F1EA]/[0.06] text-[#C8C3B9] hover:bg-[#F4F1EA]/[0.12] hover:text-[#F4F1EA]'
          }`}
        >
          <Home
            className={`h-[19px] w-[19px] shrink-0 ${
              activeTab === 'home' ? 'stroke-[2.2]' : 'stroke-[1.8]'
            }`}
          />
          <span>Home</span>
        </button>

        {/* Center Add Task Button — flush and centered inside the bottom dock */}
        <button
          type="button"
          onClick={onOpenAddTask}
          aria-label="Add Task"
          className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[#F4F1EA] text-[#062326] shadow-xs transition-all duration-150 hover:bg-[#EAE5DB] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]"
        >
          <Plus className="h-[22px] w-[22px] stroke-[2.4]" />
        </button>

        {/* Profile Tab */}
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          aria-current={activeTab === 'profile' ? 'page' : undefined}
          className={`flex h-[46px] w-full items-center justify-center gap-2 rounded-full px-4 text-[0.86rem] font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA] ${
            activeTab === 'profile'
              ? 'bg-[#F4F1EA] text-[#062326] shadow-xs'
              : 'bg-[#F4F1EA]/[0.06] text-[#C8C3B9] hover:bg-[#F4F1EA]/[0.12] hover:text-[#F4F1EA]'
          }`}
        >
          <User
            className={`h-[19px] w-[19px] shrink-0 ${
              activeTab === 'profile' ? 'stroke-[2.2]' : 'stroke-[1.8]'
            }`}
          />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
