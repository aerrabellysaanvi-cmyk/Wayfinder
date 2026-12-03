import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  MessageSquare,
  Plus,
  RefreshCw,
  Star,
  Trash2,
} from 'lucide-react';
import type { MilestoneTask, StudentProfile, TaskPhase, TaskStatus } from '../types/career';

interface RoadmapViewProps {
  profile: StudentProfile;
  tasks: MilestoneTask[];
  isRegenerating: boolean;
  onRegenerateRoadmap: () => Promise<void>;
  onCycleTaskStatus: (taskId: string) => void;
  onSetFocusTask: (taskId: string) => void;
  onAddTask: (task: Omit<MilestoneTask, 'id'>) => void;
  onDeleteTask: (taskId: string) => void;
  onCoachTask: (task: MilestoneTask) => void;
}

const PHASES: TaskPhase[] = [
  'Foundation',
  'Projects & Proof',
  'Outreach & Network',
  'Interview Readiness',
];

const STATUS_META: Record<
  TaskStatus,
  { label: string; icon: React.FC<{ className?: string }>; textClass: string }
> = {
  todo: { label: 'To do', icon: Circle, textClass: 'text-slate-600' },
  in_progress: { label: 'In progress', icon: Clock, textClass: 'text-amber-700' },
  completed: { label: 'Completed', icon: CheckCircle2, textClass: 'text-emerald-700' },
};

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  profile,
  tasks,
  isRegenerating,
  onRegenerateRoadmap,
  onCycleTaskStatus,
  onSetFocusTask,
  onAddTask,
  onDeleteTask,
  onCoachTask,
}) => {
  const [phaseFilter, setPhaseFilter] = useState<'All' | TaskPhase>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newPhase, setNewPhase] = useState<TaskPhase>('Projects & Proof');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newWhy, setNewWhy] = useState('');
  const [newHours, setNewHours] = useState(3);
  const [newDue, setNewDue] = useState('Next 2 weeks');

  const filteredTasks = tasks.filter((t) => {
    if (phaseFilter !== 'All' && t.phase !== phaseFilter) return false;
    if (statusFilter === 'active' && t.status === 'completed') return false;
    if (statusFilter === 'completed' && t.status !== 'completed') return false;
    return true;
  });

  const phasesToDisplay = phaseFilter === 'All' ? PHASES : [phaseFilter];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask({
      phase: newPhase,
      title: newTitle.trim(),
      description: newDescription.trim() || 'Custom milestone added to your plan.',
      whyItMatters:
        newWhy.trim() || `Supports your preparation toward ${profile.targetRole}.`,
      estimatedHours: Math.max(1, Number(newHours) || 2),
      status: 'todo',
      priority: 'standard',
      dueWindow: newDue.trim() || 'Upcoming',
    });
    setNewTitle('');
    setNewDescription('');
    setNewWhy('');
    setNewHours(3);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {profile.major} · {profile.weeklyHoursBudget} hrs/week budget
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-slate-900">
              Roadmap to {profile.targetRole}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add milestone</span>
            </button>
            <button
              type="button"
              onClick={() => void onRegenerateRoadmap()}
              disabled={isRegenerating}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isRegenerating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Rebuilding...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Adapt roadmap with AI</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Interactive Filter Controls */}
        <div className="mt-5 pt-5 border-t border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['All', ...PHASES] as const).map((phase) => (
              <button
                key={phase}
                type="button"
                onClick={() => setPhaseFilter(phase)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  phaseFilter === phase
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {phase}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'active', label: 'Active' },
                { id: 'completed', label: 'Completed' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === opt.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleCreateTask}
            className="mt-5 pt-5 border-t border-slate-200 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="new-task-title" className="block text-xs font-medium text-slate-700">
                  Milestone title
                </label>
                <input
                  id="new-task-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Draft 2 tailored cover story paragraphs"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="new-task-phase" className="block text-xs font-medium text-slate-700">
                  Phase
                </label>
                <select
                  id="new-task-phase"
                  value={newPhase}
                  onChange={(e) => setNewPhase(e.target.value as TaskPhase)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {PHASES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="new-task-desc" className="block text-xs font-medium text-slate-700">
                  Action details
                </label>
                <input
                  id="new-task-desc"
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="What concrete deliverable marks this complete?"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="new-task-hours" className="block text-xs font-medium text-slate-700">
                    Est. hours
                  </label>
                  <input
                    id="new-task-hours"
                    type="number"
                    min={1}
                    max={40}
                    value={newHours}
                    onChange={(e) => setNewHours(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="new-task-due" className="block text-xs font-medium text-slate-700">
                    Window
                  </label>
                  <input
                    id="new-task-due"
                    type="text"
                    value={newDue}
                    onChange={(e) => setNewDue(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="new-task-why" className="block text-xs font-medium text-slate-700">
                Why it matters for your goal (optional)
              </label>
              <input
                id="new-task-why"
                type="text"
                value={newWhy}
                onChange={(e) => setNewWhy(e.target.value)}
                placeholder="How does this move you closer to your target role?"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                Save milestone
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Grouped Phase Lists */}
      <div className="space-y-6">
        {phasesToDisplay.map((phase, idx) => {
          const phaseTasks = filteredTasks.filter((t) => t.phase === phase);
          if (phaseTasks.length === 0) return null;
          const phaseCompleted = phaseTasks.filter((t) => t.status === 'completed').length;

          return (
            <section key={phase} className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  0{idx + 1}. {phase}
                </h2>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {phaseCompleted} / {phaseTasks.length} done
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {phaseTasks.map((task) => {
                  const statusInfo = STATUS_META[task.status];
                  const StatusIcon = statusInfo.icon;
                  const isFocus = task.priority === 'focus' && task.status !== 'completed';

                  return (
                    <div
                      key={task.id}
                      className="py-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <button
                            type="button"
                            onClick={() => onCycleTaskStatus(task.id)}
                            className={`inline-flex items-center gap-1.5 font-medium hover:underline ${statusInfo.textClass}`}
                            title="Click to cycle status"
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            <span>{statusInfo.label}</span>
                          </button>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">~{task.estimatedHours} hrs</span>
                          <span aria-hidden="true">·</span>
                          <span>{task.dueWindow}</span>
                          {isFocus && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-blue-700">Current Focus</span>
                            </>
                          )}
                        </div>

                        <h3
                          className={`text-base font-semibold ${
                            task.status === 'completed'
                              ? 'text-slate-500 line-through'
                              : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{task.description}</p>
                        <p className="text-xs text-slate-500">Why it matters: {task.whyItMatters}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {!isFocus && task.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => onSetFocusTask(task.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                          >
                            <Star className="h-3.5 w-3.5 text-slate-400" />
                            <span>Set focus</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onCoachTask(task)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                          <span>Coach me</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          className="inline-flex items-center rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-red-600 hover:border-red-200 transition-colors"
                          aria-label={`Delete ${task.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {filteredTasks.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-900">
              No milestones match this filter.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Switch filters above or add a new milestone to your plan.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
