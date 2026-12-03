import React, { useState } from 'react';
import {
  CalendarCheck,
  Compass,
  Map,
  MessageSquare,
  RotateCcw,
  UserCheck,
  X,
} from 'lucide-react';
import type { StudentProfile } from '../types/career';

export type WorkspaceTab = 'today' | 'roadmap' | 'mentor' | 'checkins' | 'profile';

interface SidebarNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  profile: StudentProfile;
  openTasksCount: number;
  memoriesCount: number;
  onResetWorkspace: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'today', label: 'Today', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'mentor', label: 'Mentor', icon: MessageSquare },
  { id: 'checkins', label: 'Check-ins', icon: CalendarCheck },
  { id: 'profile', label: 'Profile & Memory', icon: UserCheck },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  onSelectTab,
  profile,
  openTasksCount,
  memoriesCount,
  onResetWorkspace,
  mobileOpen,
  onCloseMobile,
}) => {
  const [avatarError, setAvatarError] = useState(false);

  const initials = profile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 px-4 py-5">
      <div>
        <div className="flex items-center justify-between px-2 pb-6">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Wayfinder
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Workspace sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const trailingCount =
              item.id === 'roadmap'
                ? openTasksCount
                : item.id === 'profile'
                  ? memoriesCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {trailingCount !== null && (
                  <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0">
                    {trailingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 flex items-center justify-center">
            {!avatarError ? (
              <img
                src="/src/assets/images/student_profile_portrait_1796282221222.jpg"
                alt={profile.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs font-semibold text-slate-700">{initials}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{profile.name}</p>
            <p className="truncate text-xs text-slate-500">
              {profile.major} · {profile.targetTimeline}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetWorkspace}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          <span>Switch or reset profile</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 w-64 max-w-full h-full">{navContent}</div>
        </div>
      )}
    </>
  );
};
