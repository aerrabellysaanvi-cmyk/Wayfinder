export type TaskPhase =
  | 'Foundation'
  | 'Projects & Proof'
  | 'Outreach & Network'
  | 'Interview Readiness';

export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type MemoryCategory = 'strength' | 'blocker' | 'preference' | 'goal_context';

export type MentorMode = 'mentor' | 'interview' | 'resume' | 'checkin';

export interface StudentProfile {
  id: string;
  name: string;
  major: string;
  academicYear: string;
  university: string;
  targetRole: string;
  targetTimeline: string;
  weeklyHoursBudget: number;
  learningStyle: string;
  currentConfidence: number;
  strengths: string[];
  skillGaps: string[];
  experiences: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CompanionMemory {
  id: string;
  category: MemoryCategory;
  content: string;
  source: 'onboarding' | 'chat' | 'check_in' | 'manual';
  createdAt: string;
}

export interface MilestoneTask {
  id: string;
  phase: TaskPhase;
  title: string;
  description: string;
  whyItMatters: string;
  estimatedHours: number;
  status: TaskStatus;
  priority: 'focus' | 'standard';
  dueWindow: string;
  completedAt?: string;
}

export interface CheckInEntry {
  id: string;
  date: string;
  energyLevel: number;
  confidenceLevel: number;
  hoursInvested: number;
  wins: string;
  blockers: string;
  companionReflection: string;
  suggestedFocusAdjustment?: string;
}

export interface ProposedMemoryAction {
  kind: 'add_memory';
  category: MemoryCategory;
  content: string;
}

export interface ProposedTaskAction {
  kind: 'add_task';
  phase: TaskPhase;
  title: string;
  description: string;
  whyItMatters: string;
  estimatedHours: number;
  dueWindow: string;
}

export interface ProposedFocusAction {
  kind: 'set_focus';
  taskId: string;
  taskTitle: string;
}

export type ProposedCompanionAction =
  | ProposedMemoryAction
  | ProposedTaskAction
  | ProposedFocusAction;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  mode: MentorMode;
  content: string;
  createdAt: string;
  proposedActions?: ProposedCompanionAction[];
  appliedActionIndices?: number[];
}

export interface CompanionBrief {
  headline: string;
  guidance: string;
  recommendedTaskTitle?: string;
  checkInPrompt: string;
  generatedAt: string;
}

export interface CareerWorkspaceState {
  profile: StudentProfile | null;
  memories: CompanionMemory[];
  tasks: MilestoneTask[];
  checkIns: CheckInEntry[];
  messages: ChatMessage[];
  brief: CompanionBrief | null;
}
