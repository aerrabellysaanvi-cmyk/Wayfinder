import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Loader2,
  Plus,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import type {
  ChatMessage,
  CompanionMemory,
  MentorMode,
  MilestoneTask,
  ProposedCompanionAction,
  StudentProfile,
} from '../types/career';

interface MentorViewProps {
  profile: StudentProfile;
  memories: CompanionMemory[];
  tasks: MilestoneTask[];
  messages: ChatMessage[];
  mode: MentorMode;
  draftPrompt: string;
  isSending: boolean;
  errorMessage: string | null;
  onChangeMode: (mode: MentorMode) => void;
  onConsumeDraftPrompt: () => void;
  onSendMessage: (content: string, mode: MentorMode) => Promise<void>;
  onApplyProposedAction: (messageId: string, actionIndex: number, action: ProposedCompanionAction) => void;
  onClearChat: () => void;
}

const MODE_OPTIONS: Array<{ id: MentorMode; label: string; description: string }> = [
  {
    id: 'mentor',
    label: 'General Mentor',
    description: 'Open career guidance grounded in your dossier and schedule.',
  },
  {
    id: 'interview',
    label: 'Mock Interview',
    description: 'Practice role-specific technical or behavioral prompts one question at a time.',
  },
  {
    id: 'resume',
    label: 'Resume Framing',
    description: 'Turn classes, labs, and clubs into sharp impact statements.',
  },
  {
    id: 'checkin',
    label: 'Recalibrate',
    description: 'Adjust your plan around exams, low energy, or shifting interests.',
  },
];

export const MentorView: React.FC<MentorViewProps> = ({
  profile,
  memories,
  tasks,
  messages,
  mode,
  draftPrompt,
  isSending,
  errorMessage,
  onChangeMode,
  onConsumeDraftPrompt,
  onSendMessage,
  onApplyProposedAction,
  onClearChat,
}) => {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);
  const focusTask = tasks.find((t) => t.priority === 'focus' && t.status !== 'completed');

  useEffect(() => {
    if (draftPrompt) {
      setInput(draftPrompt);
      onConsumeDraftPrompt();
    }
  }, [draftPrompt, onConsumeDraftPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  const starterPrompts: Record<MentorMode, string[]> = {
    mentor: [
      `Given my ${profile.weeklyHoursBudget}h/week budget, what should I prioritize before ${profile.targetTimeline}?`,
      focusTask
        ? `Break down "${focusTask.title}" into a 45-minute first step.`
        : `What proof project would make me stand out for ${profile.targetRole}?`,
      `I feel behind compared to classmates—help me build a realistic plan from where I am.`,
    ],
    interview: [
      `Ask me one realistic behavioral or technical interview question for ${profile.targetRole}.`,
      `Help me deliver a tight 60-second "Tell me about yourself" pitch using my ${profile.major} background.`,
    ],
    resume: [
      profile.experiences[0]
        ? `Help me rewrite this experience into 2 strong resume bullets: "${profile.experiences[0]}"`
        : `How do I turn class coursework in ${profile.major} into credible resume proof?`,
      `Audit which of my current strengths matter most for ${profile.targetRole}.`,
    ],
    checkin: [
      `Midterms are piling up—how should I scale back this week without losing momentum?`,
      `I keep procrastinating on my current milestone. Help me figure out why.`,
    ],
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput('');
    await onSendMessage(trimmed, mode);
  };

  const activeModeInfo = MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden min-h-[640px] max-h-[calc(100vh-140px)]">
      {/* Top Mode & Context Bar */}
      <div className="border-b border-slate-200 px-6 py-4 space-y-3 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {MODE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeMode(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  mode === opt.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearChat}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear thread</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>{activeModeInfo.description}</span>
          <span className="font-mono tabular-nums">
            Context: {profile.targetRole} · {memories.length} memories ·{' '}
            {tasks.filter((t) => t.status !== 'completed').length} open tasks
          </span>
        </div>
      </div>

      {/* Message Thread */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 bg-slate-50/50">
        {messages.length === 0 ? (
          <div className="mx-auto max-w-2xl py-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Ready when you are, {profile.name}.
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                I already have your {profile.major} background, {profile.weeklyHoursBudget}h/week schedule, and roadmap in view. Pick a starting prompt or ask whatever is on your mind.
              </p>
            </div>

            <div className="space-y-2.5">
              {starterPrompts[mode].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setInput(prompt)}
                  className="block w-full text-left rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 hover:border-blue-600 hover:text-slate-900 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-2xl rounded-xl px-4 py-3.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <div className="mb-1 text-[11px] font-medium opacity-70">
                    {isUser ? profile.name : 'Wayfinder'} ·{' '}
                    {MODE_OPTIONS.find((m) => m.id === msg.mode)?.label ?? 'Mentor'}
                  </div>
                  <div>{msg.content}</div>
                </div>

                {/* Structured Companion Proposals (Memory / Task / Focus) */}
                {!isUser && msg.proposedActions && msg.proposedActions.length > 0 && (
                  <div className="mt-2 max-w-2xl w-full space-y-2">
                    {msg.proposedActions.map((action, idx) => {
                      const applied = msg.appliedActionIndices?.includes(idx) ?? false;

                      return (
                        <div
                          key={`${msg.id}-action-${idx}`}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            {action.kind === 'add_memory' && (
                              <p className="text-slate-700">
                                <span className="font-semibold text-slate-900">Remember: </span>
                                {action.content}
                              </p>
                            )}
                            {action.kind === 'add_task' && (
                              <p className="text-slate-700">
                                <span className="font-semibold text-slate-900">
                                  Add milestone ({action.phase} · ~{action.estimatedHours}h):{' '}
                                </span>
                                {action.title}
                              </p>
                            )}
                            {action.kind === 'set_focus' && (
                              <p className="text-slate-700">
                                <span className="font-semibold text-slate-900">Switch focus: </span>
                                {action.taskTitle}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            disabled={applied}
                            onClick={() => onApplyProposedAction(msg.id, idx, action)}
                            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              applied
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                            }`}
                          >
                            {applied ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Applied</span>
                              </>
                            ) : action.kind === 'add_memory' ? (
                              <>
                                <BookmarkPlus className="h-3.5 w-3.5" />
                                <span>Save memory</span>
                              </>
                            ) : action.kind === 'add_task' ? (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                <span>Add to roadmap</span>
                              </>
                            ) : (
                              <>
                                <Star className="h-3.5 w-3.5" />
                                <span>Set as focus</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex items-start">
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-blue-700" />
              <span>Thinking with your roadmap and notes...</span>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Error Banner & Input Bar */}
      <div className="border-t border-slate-200 bg-white p-4">
        {errorMessage && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-end gap-3">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSubmit(e);
              }
            }}
            placeholder={`Message your companion (${activeModeInfo.label})...`}
            className="flex-1 resize-none rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
