import { useCallback, useEffect, useState } from 'react';
import { Menu, MessageSquare } from 'lucide-react';
import { CheckInsView } from './components/CheckInsView';
import { MentorView } from './components/MentorView';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProfileMemoryView } from './components/ProfileMemoryView';
import { RoadmapView } from './components/RoadmapView';
import { SidebarNav, type WorkspaceTab } from './components/SidebarNav';
import { TodayView } from './components/TodayView';
import type { StudentPreset } from './data/presets';
import {
  generatePersonalizedRoadmap,
  refreshCompanionBrief,
  sendCompanionMessage,
  submitWeeklyCheckIn,
} from './services/companionApi';
import type {
  CareerWorkspaceState,
  ChatMessage,
  CheckInEntry,
  CompanionMemory,
  MemoryCategory,
  MentorMode,
  MilestoneTask,
  ProposedCompanionAction,
  StudentProfile,
} from './types/career';
import {
  clearWorkspaceState,
  EMPTY_WORKSPACE,
  loadWorkspaceState,
  saveWorkspaceState,
} from './utils/storage';

const TAB_LABELS: Record<WorkspaceTab, string> = {
  today: 'Today',
  roadmap: 'Roadmap',
  mentor: 'Mentor',
  checkins: 'Check-ins',
  profile: 'Profile & Memory',
};

export default function App() {
  const [workspace, setWorkspace] = useState<CareerWorkspaceState>(() => loadWorkspaceState());
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('today');
  const [mentorMode, setMentorMode] = useState<MentorMode>('mentor');
  const [draftMentorPrompt, setDraftMentorPrompt] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [isSubmittingCheckIn, setIsSubmittingCheckIn] = useState(false);
  const [isRefreshingBrief, setIsRefreshingBrief] = useState(false);

  const [onboardingError, setOnboardingError] = useState<string | null>(null);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [checkInError, setCheckInError] = useState<string | null>(null);

  useEffect(() => {
    if (workspace.profile) {
      saveWorkspaceState(workspace);
    }
  }, [workspace]);

  const handleCreateCustomProfile = async (profile: StudentProfile) => {
    setOnboardingError(null);
    setIsGeneratingRoadmap(true);
    try {
      const result = await generatePersonalizedRoadmap(profile, []);
      setWorkspace({
        profile,
        tasks: result.tasks,
        memories: result.memories,
        checkIns: [],
        messages: [],
        brief: result.brief,
      });
      setActiveTab('today');
    } catch (err) {
      setOnboardingError(
        err instanceof Error ? err.message : 'Unable to generate your roadmap right now.',
      );
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  const handleSelectPreset = (preset: StudentPreset) => {
    const now = new Date().toISOString();
    const profile: StudentProfile = {
      ...preset.profile,
      id: `student-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    const tasks: MilestoneTask[] = preset.starterTasks.map((t, i) => ({
      ...t,
      id: `preset-task-${Date.now()}-${i}`,
    }));
    const memories: CompanionMemory[] = preset.starterMemories.map((m, i) => ({
      ...m,
      id: `preset-mem-${Date.now()}-${i}`,
      createdAt: now,
    }));
    const checkIns: CheckInEntry[] = [
      {
        ...preset.starterCheckIn,
        id: `preset-checkin-${Date.now()}`,
      },
    ];
    setWorkspace({
      profile,
      tasks,
      memories,
      checkIns,
      messages: [],
      brief: {
        ...preset.starterBrief,
        generatedAt: now,
      },
    });
    setOnboardingError(null);
    setActiveTab('today');
  };

  const handleResetWorkspace = () => {
    clearWorkspaceState();
    setWorkspace(EMPTY_WORKSPACE);
    setConfirmResetOpen(false);
    setActiveTab('today');
    setWorkspaceError(null);
  };

  const handleRefreshBrief = async () => {
    if (!workspace.profile) return;
    setWorkspaceError(null);
    setIsRefreshingBrief(true);
    try {
      const freshBrief = await refreshCompanionBrief({
        profile: workspace.profile,
        memories: workspace.memories,
        tasks: workspace.tasks,
        checkIns: workspace.checkIns,
      });
      setWorkspace((prev) => ({ ...prev, brief: freshBrief }));
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Could not refresh your companion brief.',
      );
    } finally {
      setIsRefreshingBrief(false);
    }
  };

  const handleRegenerateRoadmap = async () => {
    if (!workspace.profile) return;
    setWorkspaceError(null);
    setIsGeneratingRoadmap(true);
    try {
      const result = await generatePersonalizedRoadmap(workspace.profile, workspace.memories);
      setWorkspace((prev) => ({
        ...prev,
        tasks: result.tasks,
        brief: result.brief,
        memories: [...result.memories, ...prev.memories].slice(0, 20),
      }));
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Unable to rebuild roadmap right now.',
      );
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  const handleToggleTaskDone = (taskId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const nextStatus = task.status === 'completed' ? 'in_progress' : 'completed';
        return {
          ...task,
          status: nextStatus,
          completedAt: nextStatus === 'completed' ? new Date().toISOString() : undefined,
        };
      }),
    }));
  };

  const handleCycleTaskStatus = (taskId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const nextStatus =
          task.status === 'todo'
            ? 'in_progress'
            : task.status === 'in_progress'
              ? 'completed'
              : 'todo';
        return {
          ...task,
          status: nextStatus,
          completedAt: nextStatus === 'completed' ? new Date().toISOString() : undefined,
        };
      }),
    }));
  };

  const handleSetFocusTask = (taskId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => ({
        ...task,
        priority: task.id === taskId ? 'focus' : 'standard',
        status: task.id === taskId && task.status === 'todo' ? 'in_progress' : task.status,
      })),
    }));
  };

  const handleAddTask = (taskInput: Omit<MilestoneTask, 'id'>) => {
    const newTask: MilestoneTask = {
      ...taskInput,
      id: `task-${Date.now()}`,
    };
    setWorkspace((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleOpenMentorWithPrompt = (prompt: string, mode: MentorMode = 'mentor') => {
    setMentorMode(mode);
    setDraftMentorPrompt(prompt);
    setActiveTab('mentor');
  };

  const handleConsumeDraftPrompt = useCallback(() => {
    setDraftMentorPrompt('');
  }, []);

  const handleSendChatMessage = async (content: string, mode: MentorMode) => {
    if (!workspace.profile) return;
    setChatError(null);

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      mode,
      content,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...workspace.messages, userMsg];
    setWorkspace((prev) => ({ ...prev, messages: nextMessages }));
    setIsSendingChat(true);

    try {
      const response = await sendCompanionMessage({
        profile: workspace.profile,
        memories: workspace.memories,
        tasks: workspace.tasks,
        checkIns: workspace.checkIns,
        messages: workspace.messages,
        userMessage: content,
        mode,
      });

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-a`,
        role: 'assistant',
        mode,
        content: response.reply,
        createdAt: new Date().toISOString(),
        proposedActions: response.proposedActions,
        appliedActionIndices: [],
      };

      setWorkspace((prev) => ({
        ...prev,
        messages: [...prev.messages, assistantMsg],
      }));
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Unable to send message right now.',
      );
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleApplyProposedAction = (
    messageId: string,
    actionIndex: number,
    action: ProposedCompanionAction,
  ) => {
    const now = new Date().toISOString();

    setWorkspace((prev) => {
      let nextMemories = prev.memories;
      let nextTasks = prev.tasks;

      if (action.kind === 'add_memory') {
        const exists = prev.memories.some(
          (m) => m.content.toLowerCase() === action.content.toLowerCase(),
        );
        if (!exists) {
          nextMemories = [
            {
              id: `mem-${Date.now()}`,
              category: action.category,
              content: action.content,
              source: 'chat',
              createdAt: now,
            },
            ...prev.memories,
          ];
        }
      } else if (action.kind === 'add_task') {
        nextTasks = [
          {
            id: `task-${Date.now()}`,
            phase: action.phase,
            title: action.title,
            description: action.description,
            whyItMatters: action.whyItMatters,
            estimatedHours: action.estimatedHours,
            status: 'todo',
            priority: 'standard',
            dueWindow: action.dueWindow,
          },
          ...prev.tasks,
        ];
      } else if (action.kind === 'set_focus') {
        nextTasks = prev.tasks.map((t) => ({
          ...t,
          priority: t.id === action.taskId ? 'focus' : 'standard',
          status: t.id === action.taskId && t.status === 'todo' ? 'in_progress' : t.status,
        }));
      }

      const nextMessages = prev.messages.map((m) => {
        if (m.id !== messageId) return m;
        const applied = m.appliedActionIndices ?? [];
        if (applied.includes(actionIndex)) return m;
        return { ...m, appliedActionIndices: [...applied, actionIndex] };
      });

      return {
        ...prev,
        memories: nextMemories,
        tasks: nextTasks,
        messages: nextMessages,
      };
    });
  };

  const handleSubmitCheckIn = async (input: {
    energyLevel: number;
    confidenceLevel: number;
    hoursInvested: number;
    wins: string;
    blockers: string;
  }) => {
    if (!workspace.profile) return;
    setCheckInError(null);
    setIsSubmittingCheckIn(true);

    try {
      const result = await submitWeeklyCheckIn({
        profile: workspace.profile,
        memories: workspace.memories,
        tasks: workspace.tasks,
        checkIns: workspace.checkIns,
        checkInInput: input,
      });

      const entry: CheckInEntry = {
        id: `checkin-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        energyLevel: input.energyLevel,
        confidenceLevel: input.confidenceLevel,
        hoursInvested: input.hoursInvested,
        wins: input.wins,
        blockers: input.blockers,
        companionReflection: result.reflection,
        suggestedFocusAdjustment: result.suggestedFocusAdjustment,
      };

      setWorkspace((prev) => ({
        ...prev,
        profile: prev.profile
          ? { ...prev.profile, currentConfidence: input.confidenceLevel }
          : null,
        checkIns: [entry, ...prev.checkIns],
        memories: result.newMemory ? [result.newMemory, ...prev.memories] : prev.memories,
        brief: result.brief,
      }));
    } catch (err) {
      setCheckInError(
        err instanceof Error ? err.message : 'Unable to save check-in right now.',
      );
    } finally {
      setIsSubmittingCheckIn(false);
    }
  };

  const handleUpdateProfile = (updated: StudentProfile) => {
    setWorkspace((prev) => ({ ...prev, profile: updated }));
  };

  const handleAddMemory = (category: MemoryCategory, content: string) => {
    const newMem: CompanionMemory = {
      id: `mem-${Date.now()}`,
      category,
      content,
      source: 'manual',
      createdAt: new Date().toISOString(),
    };
    setWorkspace((prev) => ({ ...prev, memories: [newMem, ...prev.memories] }));
  };

  const handleDeleteMemory = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== id),
    }));
  };

  if (!workspace.profile) {
    return (
      <OnboardingFlow
        onCreateCustomProfile={handleCreateCustomProfile}
        onSelectPreset={handleSelectPreset}
        isGenerating={isGeneratingRoadmap}
        errorMessage={onboardingError}
      />
    );
  }

  const openTasksCount = workspace.tasks.filter((t) => t.status !== 'completed').length;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <SidebarNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        profile={workspace.profile}
        openTasksCount={openTasksCount}
        memoriesCount={workspace.memories.length}
        onResetWorkspace={() => setConfirmResetOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="border-b border-slate-200 bg-white px-6 py-3.5">
          <div className="mx-auto max-w-5xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden rounded-md p-1.5 text-slate-600 hover:bg-slate-100"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="text-slate-400 whitespace-nowrap">Wayfinder</span>
                <span className="text-slate-300" aria-hidden="true">
                  /
                </span>
                <span className="font-semibold text-slate-900 truncate">
                  {TAB_LABELS[activeTab]}
                </span>
              </div>
            </div>

            {activeTab !== 'mentor' ? (
              <button
                type="button"
                onClick={() => setActiveTab('mentor')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Ask Mentor</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('checkins')}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                Log Check-in
              </button>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-6 py-6 lg:py-8">
          <div className="mx-auto max-w-5xl space-y-6">
            {workspaceError && (
              <div className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                <span>{workspaceError}</span>
                <button
                  type="button"
                  onClick={() => setWorkspaceError(null)}
                  className="text-xs font-semibold underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {activeTab === 'today' && (
              <TodayView
                profile={workspace.profile}
                brief={workspace.brief}
                tasks={workspace.tasks}
                memories={workspace.memories}
                checkIns={workspace.checkIns}
                isRefreshingBrief={isRefreshingBrief}
                onRefreshBrief={handleRefreshBrief}
                onToggleTaskStatus={handleToggleTaskDone}
                onSetFocusTask={handleSetFocusTask}
                onOpenMentorWithPrompt={(p) => handleOpenMentorWithPrompt(p, 'mentor')}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'roadmap' && (
              <RoadmapView
                profile={workspace.profile}
                tasks={workspace.tasks}
                isRegenerating={isGeneratingRoadmap}
                onRegenerateRoadmap={handleRegenerateRoadmap}
                onCycleTaskStatus={handleCycleTaskStatus}
                onSetFocusTask={handleSetFocusTask}
                onAddTask={handleAddTask}
                onDeleteTask={handleDeleteTask}
                onCoachTask={(task) =>
                  handleOpenMentorWithPrompt(
                    `Let's work through my "${task.title}" milestone (${task.phase}). Here is what I have so far and where I could use guidance:`,
                    'mentor',
                  )
                }
              />
            )}

            {activeTab === 'mentor' && (
              <MentorView
                profile={workspace.profile}
                memories={workspace.memories}
                tasks={workspace.tasks}
                messages={workspace.messages}
                mode={mentorMode}
                draftPrompt={draftMentorPrompt}
                isSending={isSendingChat}
                errorMessage={chatError}
                onChangeMode={setMentorMode}
                onConsumeDraftPrompt={handleConsumeDraftPrompt}
                onSendMessage={handleSendChatMessage}
                onApplyProposedAction={handleApplyProposedAction}
                onClearChat={() => setWorkspace((prev) => ({ ...prev, messages: [] }))}
              />
            )}

            {activeTab === 'checkins' && (
              <CheckInsView
                profile={workspace.profile}
                checkIns={workspace.checkIns}
                isSubmitting={isSubmittingCheckIn}
                errorMessage={checkInError}
                onSubmitCheckIn={handleSubmitCheckIn}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileMemoryView
                profile={workspace.profile}
                memories={workspace.memories}
                isRegenerating={isGeneratingRoadmap}
                onUpdateProfile={handleUpdateProfile}
                onRegenerateRoadmap={handleRegenerateRoadmap}
                onAddMemory={handleAddMemory}
                onDeleteMemory={handleDeleteMemory}
              />
            )}
          </div>
        </main>
      </div>

      {/* Inline Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 id="reset-dialog-title" className="font-display text-lg font-semibold text-slate-900">
              Switch or reset student profile?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              This will clear your current local roadmap, check-ins, and saved memories so you can start a fresh student profile or try another sample.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Keep current profile
              </button>
              <button
                type="button"
                onClick={handleResetWorkspace}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700"
              >
                Reset & switch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
