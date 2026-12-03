import type {
  CheckInEntry,
  ChatMessage,
  CompanionBrief,
  CompanionMemory,
  MentorMode,
  MilestoneTask,
  ProposedCompanionAction,
  StudentProfile,
} from '../types/career';

async function postJson<TResponse>(url: string, payload: unknown): Promise<TResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as TResponse & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export async function generatePersonalizedRoadmap(
  profile: StudentProfile,
  memories: CompanionMemory[],
): Promise<{
  tasks: MilestoneTask[];
  memories: CompanionMemory[];
  brief: CompanionBrief;
}> {
  return postJson('/api/companion/generate-roadmap', { profile, memories });
}

export async function sendCompanionMessage(params: {
  profile: StudentProfile;
  memories: CompanionMemory[];
  tasks: MilestoneTask[];
  checkIns: CheckInEntry[];
  messages: ChatMessage[];
  userMessage: string;
  mode: MentorMode;
}): Promise<{
  reply: string;
  proposedActions: ProposedCompanionAction[];
}> {
  return postJson('/api/companion/chat', params);
}

export async function submitWeeklyCheckIn(params: {
  profile: StudentProfile;
  memories: CompanionMemory[];
  tasks: MilestoneTask[];
  checkIns: CheckInEntry[];
  checkInInput: {
    energyLevel: number;
    confidenceLevel: number;
    hoursInvested: number;
    wins: string;
    blockers: string;
  };
}): Promise<{
  reflection: string;
  suggestedFocusAdjustment: string;
  newMemory: CompanionMemory | null;
  brief: CompanionBrief;
}> {
  return postJson('/api/companion/checkin', params);
}

export async function refreshCompanionBrief(params: {
  profile: StudentProfile;
  memories: CompanionMemory[];
  tasks: MilestoneTask[];
  checkIns: CheckInEntry[];
}): Promise<CompanionBrief> {
  return postJson('/api/companion/brief', params);
}
