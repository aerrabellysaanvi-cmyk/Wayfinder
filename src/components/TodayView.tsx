import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import type {
  CheckInEntry,
  CompanionBrief,
  CompanionMemory,
  MilestoneTask,
  StudentProfile,
} from '../types/career';
import type { WorkspaceTab } from './SidebarNav';

interface TodayViewProps {
  profile: StudentProfile;
  brief: CompanionBrief | null;
  tasks: MilestoneTask[];
  memories: CompanionMemory[];
  checkIns: CheckInEntry[];
  isRefreshingBrief: boolean;
  onRefreshBrief: () => Promise<void>;
  onToggleTaskStatus: (taskId: string) => void;
  onSetFocusTask: (taskId: string) => void;
  onOpenMentorWithPrompt: (prompt: string) => void;
  onNavigate: (tab: WorkspaceTab) => void;
}

const MEMORY_LABELS: Record<CompanionMemory['category'], string> = {
  strength: 'Strength',
  blocker: 'Friction point',
  preference: 'Working preference',
  goal_context: 'Goal context',
};

export const TodayView: React.FC<TodayViewProps> = ({
  profile,
  brief,
  tasks,
  memories,
  checkIns,
  isRefreshingBrief,
  onRefreshBrief,
  onToggleTaskStatus,
  onSetFocusTask,
  onOpenMentorWithPrompt,
  onNavigate,
}) => {
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const activeTasks = tasks.filter((t) => t.status !== 'completed');
  const focusTask =
    activeTasks.find((t) => t.priority === 'focus') ?? activeTasks[0] ?? null;
  const upcomingTasks = activeTasks
    .filter((t) => t.id !== focusTask?.id)
    .slice(0, 3);

  const latestConfidence =
    checkIns[0]?.confidenceLevel ?? profile.currentConfidence;

  return (
    <div className="space-y-6">
      {/* Dominant Visual Anchor: Companion Brief + Current Focus */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              {profile.targetRole} · {profile.targetTimeline}
            </p>
            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-slate-900">
              {brief?.headline || `Your next step toward ${profile.targetRole}`}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              {brief?.guidance ||
                `With ${profile.weeklyHoursBudget} hours a week alongside your ${profile.major} coursework, focus on completing one visible proof point at a time.`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void onRefreshBrief()}
            disabled={isRefreshingBrief}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshingBrief ? 'animate-spin' : ''}`} />
            <span>{isRefreshingBrief ? 'Updating...' : 'Refresh brief'}</span>
          </button>
        </div>

        {/* Hairline divided current focus milestone */}
        <div className="mt-6 border-t border-slate-200 pt-6">
          {focusTask ? (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-700">Current Focus</span>
                  <span aria-hidden="true">·</span>
                  <span>{focusTask.phase}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">~{focusTask.estimatedHours} hrs</span>
                  <span aria-hidden="true">·</span>
                  <span>{focusTask.dueWindow}</span>
                </div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  {focusTask.title}
                </h2>
                <p className="text-sm text-slate-600">{focusTask.description}</p>
                <p className="text-xs text-slate-500 pt-1">
                  Why this matters: {focusTask.whyItMatters}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleTaskStatus(focusTask.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Mark completed</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenMentorWithPrompt(
                      `Help me make concrete progress on my current focus milestone: "${focusTask.title}". Break down the first 45-minute session for me.`,
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Coach me on this</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  All planned roadmap milestones are complete
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Log a check-in or ask Wayfinder to design your next phase of targets.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                Open roadmap
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4-Column Grounded Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Progress summary">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Milestones completed</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-slate-900 tabular-nums">
            {completedCount} / {tasks.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Weekly study budget</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-slate-900 tabular-nums">
            {profile.weeklyHoursBudget} hrs
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Check-ins logged</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-slate-900 tabular-nums">
            {checkIns.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Latest confidence</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-slate-900 tabular-nums">
            {latestConfidence} / 5
          </p>
        </div>
      </section>

      {/* Lower 2-Column Split: Up Next + Companion Memory & Check-in Prompt */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Up next in your roadmap
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {upcomingTasks.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{task.phase}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">~{task.estimatedHours}h</span>
                      <span aria-hidden="true">·</span>
                      <span>{task.dueWindow}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{task.title}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSetFocusTask(task.id)}
                      className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      Make focus
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleTaskStatus(task.id)}
                      className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-sm text-slate-500">
              No additional queued tasks right now. Add custom milestones or regenerate your roadmap anytime.
            </p>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                What Wayfinder knows
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                Edit memory
              </button>
            </div>

            {memories.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {memories.slice(0, 4).map((mem) => (
                  <li key={mem.id} className="text-sm text-slate-700 leading-relaxed">
                    <span className="text-xs font-semibold text-slate-500">
                      {MEMORY_LABELS[mem.category]} ·{' '}
                    </span>
                    <span>{mem.content}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">
                As you chat or log check-ins, Wayfinder remembers your strengths, friction points, and preferences here.
              </p>
            )}
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>Reflection prompt</span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-slate-900">
              {brief?.checkInPrompt || 'What feels most uncertain about your next step right now?'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onOpenMentorWithPrompt(
                    brief?.checkInPrompt ||
                      'Let us talk through what feels most uncertain about my next career step.',
                  )
                }
                className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Reply in Mentor
              </button>
              <button
                type="button"
                onClick={() => onNavigate('checkins')}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Log weekly check-in
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
