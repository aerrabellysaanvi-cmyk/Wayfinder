import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  CheckInEntry,
  ChatMessage,
  CompanionMemory,
  MilestoneTask,
  MentorMode,
  ProposedCompanionAction,
  StudentProfile,
} from './src/types/career.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_ID = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw === 'GEMINI_API_KEY_MISSING') {
    return {
      status: 503,
      message: 'AI companion service is missing its API key configuration in Settings > Secrets.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'The configured Gemini API key was rejected. Please verify it in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to reach the AI companion right now. Please try again.',
  };
}

function buildStudentContextBlock(
  profile: StudentProfile,
  memories: CompanionMemory[],
  tasks: MilestoneTask[],
  checkIns: CheckInEntry[],
): string {
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const activeTasks = tasks.filter((t) => t.status !== 'completed');
  const focusTask = tasks.find((t) => t.priority === 'focus' && t.status !== 'completed');
  const recentCheckIns = checkIns.slice(0, 3);

  return [
    `STUDENT PROFILE:`,
    `- Name: ${profile.name}`,
    `- Academic Background: ${profile.academicYear}, ${profile.major}${profile.university ? ` at ${profile.university}` : ''}`,
    `- Target Goal: ${profile.targetRole} (Target timeline: ${profile.targetTimeline})`,
    `- Weekly Prep Budget: ${profile.weeklyHoursBudget} hrs/week`,
    `- Learning Style: ${profile.learningStyle}`,
    `- Self-Rated Confidence: ${profile.currentConfidence}/5`,
    `- Existing Strengths: ${profile.strengths.length > 0 ? profile.strengths.join(', ') : 'None listed yet'}`,
    `- Skill Gaps to Close: ${profile.skillGaps.length > 0 ? profile.skillGaps.join(', ') : 'None listed yet'}`,
    `- Current Experiences & Projects: ${profile.experiences.length > 0 ? profile.experiences.join(' | ') : 'None listed yet'}`,
    ``,
    `WHAT YOU REMEMBER ABOUT ${profile.name.toUpperCase()} (${memories.length} insights):`,
    memories.length > 0
      ? memories.map((m) => `- [${m.category}] ${m.content}`).join('\n')
      : '- No saved personal memories yet.',
    ``,
    `ROADMAP PROGRESS (${completedTasks.length}/${tasks.length} completed):`,
    focusTask
      ? `- Current Top Focus: [${focusTask.id}] "${focusTask.title}" (${focusTask.phase}, ~${focusTask.estimatedHours}h, ${focusTask.dueWindow})`
      : '- No active focus task set.',
    activeTasks.length > 0
      ? activeTasks
          .slice(0, 8)
          .map((t) => `- [${t.id}] (${t.status}) ${t.title} — ${t.phase}, ~${t.estimatedHours}h (${t.dueWindow})`)
          .join('\n')
      : '- All roadmap tasks completed!',
    ``,
    `RECENT CHECK-INS:`,
    recentCheckIns.length > 0
      ? recentCheckIns
          .map(
            (c) =>
              `- ${c.date}: Energy ${c.energyLevel}/5, Confidence ${c.confidenceLevel}/5, Hours ${c.hoursInvested}h. Wins: "${c.wins}". Blockers: "${c.blockers}".`,
          )
          .join('\n')
      : '- No weekly check-ins logged yet.',
  ].join('\n');
}

function getModeInstructions(mode: MentorMode): string {
  switch (mode) {
    case 'interview':
      return `COACHING MODE: Mock Interview & Pitch Practice.
Conduct realistic, tailored interview practice grounded in the student's actual experiences and target role. Ask one focused question at a time, or critique their answer using concrete specifics (STAR framing, technical depth, clarity) and give one crisp next prompt.`;
    case 'resume':
      return `COACHING MODE: Resume, Portfolio & Story Framing.
Help the student translate coursework, clubs, or side projects into sharp, quantified impact statements and compelling portfolio narratives for their target role. Never invent metrics—ask for or suggest realistic ways to measure impact.`;
    case 'checkin':
      return `COACHING MODE: Weekly Check-In & Recalibration.
Act as a steady, perceptive accountability partner. Acknowledge real effort, diagnose friction without judgment, and adjust their weekly plan to fit their actual energy and class workload.`;
    case 'mentor':
    default:
      return `COACHING MODE: Personal Career Mentor.
Give clear, thoughtful, tailored guidance rooted in what you know about the student. Connect advice directly to their background, weekly hours budget, and next roadmap milestone.`;
  }
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post('/api/companion/generate-roadmap', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      profile?: StudentProfile;
      memories?: CompanionMemory[];
    };

    if (!body?.profile || !body.profile.name || !body.profile.targetRole) {
      res.status(400).json({ error: 'Student profile with name and targetRole is required.' });
      return;
    }

    const profile = body.profile;
    const memories = Array.isArray(body.memories) ? body.memories : [];
    const ai = getGeminiClient();

    const prompt = [
      `Create a personalized, realistic career roadmap for this student.`,
      buildStudentContextBlock(profile, memories, [], []),
      ``,
      `Requirements:`,
      `1. Generate exactly 8 concrete milestone tasks across the 4 phases ("Foundation", "Projects & Proof", "Outreach & Network", "Interview Readiness"), with 2 tasks per phase.`,
      `2. Respect their weekly prep budget (${profile.weeklyHoursBudget} hrs/week) and timeline (${profile.targetTimeline}). Keep task estimates practical (2 to 8 hours each).`,
      `3. Explicitly weave in their existing strengths, academic major, experiences, and skill gaps—never generic boilerplate.`,
      `4. Mark the single best starting task with priority "focus" (and the rest "standard").`,
      `5. Generate 3 concise initial companion memories summarizing key personal traits/constraints inferred from their intake.`,
      `6. Write a warm, grounded initial Companion Brief (headline, 2-sentence guidance, and a thoughtful check-in question).`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction:
          'You are Wayfinder, a perceptive personal career mentor for college and graduate students. Output structured JSON only, grounded strictly in the student profile provided. Never invent fake credentials or toxic hustle-culture advice.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: {
                    type: Type.STRING,
                    description:
                      'One of: Foundation, Projects & Proof, Outreach & Network, Interview Readiness',
                  },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  whyItMatters: { type: Type.STRING },
                  estimatedHours: { type: Type.NUMBER },
                  priority: { type: Type.STRING, description: 'focus or standard' },
                  dueWindow: { type: Type.STRING },
                },
                required: [
                  'phase',
                  'title',
                  'description',
                  'whyItMatters',
                  'estimatedHours',
                  'priority',
                  'dueWindow',
                ],
              },
            },
            initialMemories: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: {
                    type: Type.STRING,
                    description: 'strength, blocker, preference, or goal_context',
                  },
                  content: { type: Type.STRING },
                },
                required: ['category', 'content'],
              },
            },
            brief: {
              type: Type.OBJECT,
              properties: {
                headline: { type: Type.STRING },
                guidance: { type: Type.STRING },
                recommendedTaskTitle: { type: Type.STRING },
                checkInPrompt: { type: Type.STRING },
              },
              required: ['headline', 'guidance', 'recommendedTaskTitle', 'checkInPrompt'],
            },
          },
          required: ['tasks', 'initialMemories', 'brief'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      tasks?: Array<{
        phase: string;
        title: string;
        description: string;
        whyItMatters: string;
        estimatedHours: number;
        priority: string;
        dueWindow: string;
      }>;
      initialMemories?: Array<{ category: string; content: string }>;
      brief?: {
        headline: string;
        guidance: string;
        recommendedTaskTitle?: string;
        checkInPrompt: string;
      };
    };

    const validPhases = new Set([
      'Foundation',
      'Projects & Proof',
      'Outreach & Network',
      'Interview Readiness',
    ]);
    const validCategories = new Set(['strength', 'blocker', 'preference', 'goal_context']);

    const now = new Date().toISOString();
    let hasFocus = false;
    const tasks: MilestoneTask[] = (parsed.tasks ?? []).map((t, index) => {
      const isFocus = !hasFocus && t.priority === 'focus';
      if (isFocus) hasFocus = true;
      return {
        id: `task-${Date.now()}-${index}`,
        phase: validPhases.has(t.phase)
          ? (t.phase as MilestoneTask['phase'])
          : 'Foundation',
        title: t.title,
        description: t.description,
        whyItMatters: t.whyItMatters,
        estimatedHours: Math.max(1, Math.round(Number(t.estimatedHours) || 3)),
        status: index === 0 || isFocus ? 'in_progress' : 'todo',
        priority: isFocus ? 'focus' : 'standard',
        dueWindow: t.dueWindow || 'Next 2 weeks',
      };
    });

    if (tasks.length > 0 && !hasFocus) {
      tasks[0].priority = 'focus';
      tasks[0].status = 'in_progress';
    }

    const generatedMemories: CompanionMemory[] = (parsed.initialMemories ?? []).map((m, i) => ({
      id: `mem-${Date.now()}-${i}`,
      category: validCategories.has(m.category)
        ? (m.category as CompanionMemory['category'])
        : 'goal_context',
      content: m.content,
      source: 'onboarding',
      createdAt: now,
    }));

    const brief = {
      headline: parsed.brief?.headline || `Your path toward ${profile.targetRole}`,
      guidance:
        parsed.brief?.guidance ||
        `With ${profile.weeklyHoursBudget} hours a week, focus on one concrete proof point before scaling applications.`,
      recommendedTaskTitle: parsed.brief?.recommendedTaskTitle || tasks[0]?.title,
      checkInPrompt:
        parsed.brief?.checkInPrompt || 'What feels clearest—and what feels fuzziest—about your goal right now?',
      generatedAt: now,
    };

    res.json({ tasks, memories: generatedMemories, brief });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/companion/chat', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      profile?: StudentProfile;
      memories?: CompanionMemory[];
      tasks?: MilestoneTask[];
      checkIns?: CheckInEntry[];
      messages?: ChatMessage[];
      userMessage?: string;
      mode?: MentorMode;
    };

    if (!body?.profile || !body?.userMessage?.trim()) {
      res.status(400).json({ error: 'Student profile and userMessage are required.' });
      return;
    }

    const profile = body.profile;
    const memories = Array.isArray(body.memories) ? body.memories : [];
    const tasks = Array.isArray(body.tasks) ? body.tasks : [];
    const checkIns = Array.isArray(body.checkIns) ? body.checkIns : [];
    const history = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
    const mode: MentorMode = body.mode ?? 'mentor';

    const ai = getGeminiClient();
    const studentContext = buildStudentContextBlock(profile, memories, tasks, checkIns);
    const modeInstructions = getModeInstructions(mode);

    const conversationTranscript = history
      .map((m) => `${m.role === 'user' ? profile.name : 'Wayfinder'}: ${m.content}`)
      .join('\n\n');

    const prompt = [
      conversationTranscript ? `RECENT CONVERSATION:\n${conversationTranscript}\n` : '',
      `NEW MESSAGE FROM ${profile.name.toUpperCase()}:\n${body.userMessage.trim()}`,
      ``,
      `Respond thoughtfully and concisely. If the student revealed a genuinely new personal insight (a preference, strength, constraint, or blocker not already in memory), include up to 1-2 items in newMemories. If a concrete new step would help them move forward, propose up to 1-2 tasks in proposedTasks. If an existing roadmap task ID from their list should become their new top focus, set focusTaskId to that exact ID; otherwise leave focusTaskId empty.`,
    ]
      .filter(Boolean)
      .join('\n');

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction: [
          `You are Wayfinder, a deeply attentive personal AI career companion for ${profile.name}.`,
          `Speak directly like a trusted, sharp university career advisor and senior peer mentor—warm, specific, grounded, never robotic or sycophantic.`,
          `Reference their real academic background, existing memories, and current roadmap tasks naturally rather than repeating a profile summary.`,
          `Keep replies readable (short paragraphs or crisp numbered/bulleted steps, max ~220 words unless conducting detailed feedback).`,
          ``,
          modeInstructions,
          ``,
          studentContext,
        ].join('\n'),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Direct, conversational mentor reply to the student.',
            },
            newMemories: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: {
                    type: Type.STRING,
                    description: 'strength, blocker, preference, or goal_context',
                  },
                  content: { type: Type.STRING },
                },
                required: ['category', 'content'],
              },
            },
            proposedTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: {
                    type: Type.STRING,
                    description:
                      'Foundation, Projects & Proof, Outreach & Network, or Interview Readiness',
                  },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  whyItMatters: { type: Type.STRING },
                  estimatedHours: { type: Type.NUMBER },
                  dueWindow: { type: Type.STRING },
                },
                required: [
                  'phase',
                  'title',
                  'description',
                  'whyItMatters',
                  'estimatedHours',
                  'dueWindow',
                ],
              },
            },
            focusTaskId: {
              type: Type.STRING,
              description: 'Exact existing task ID to elevate as current focus, or empty string.',
            },
          },
          required: ['reply'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      reply?: string;
      newMemories?: Array<{ category: string; content: string }>;
      proposedTasks?: Array<{
        phase: string;
        title: string;
        description: string;
        whyItMatters: string;
        estimatedHours: number;
        dueWindow: string;
      }>;
      focusTaskId?: string;
    };

    const validCategories = new Set(['strength', 'blocker', 'preference', 'goal_context']);
    const validPhases = new Set([
      'Foundation',
      'Projects & Proof',
      'Outreach & Network',
      'Interview Readiness',
    ]);

    const proposedActions: ProposedCompanionAction[] = [];

    for (const mem of (parsed.newMemories ?? []).slice(0, 2)) {
      if (mem.content?.trim()) {
        proposedActions.push({
          kind: 'add_memory',
          category: validCategories.has(mem.category)
            ? (mem.category as CompanionMemory['category'])
            : 'goal_context',
          content: mem.content.trim(),
        });
      }
    }

    for (const task of (parsed.proposedTasks ?? []).slice(0, 2)) {
      if (task.title?.trim()) {
        proposedActions.push({
          kind: 'add_task',
          phase: validPhases.has(task.phase)
            ? (task.phase as MilestoneTask['phase'])
            : 'Foundation',
          title: task.title.trim(),
          description: task.description?.trim() || '',
          whyItMatters: task.whyItMatters?.trim() || '',
          estimatedHours: Math.max(1, Math.round(Number(task.estimatedHours) || 2)),
          dueWindow: task.dueWindow?.trim() || 'This week',
        });
      }
    }

    if (parsed.focusTaskId) {
      const matched = tasks.find((t) => t.id === parsed.focusTaskId);
      if (matched) {
        proposedActions.push({
          kind: 'set_focus',
          taskId: matched.id,
          taskTitle: matched.title,
        });
      }
    }

    res.json({
      reply: parsed.reply?.trim() || 'Tell me a bit more about what feels hardest right now so we can break it down together.',
      proposedActions,
    });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/companion/checkin', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      profile?: StudentProfile;
      memories?: CompanionMemory[];
      tasks?: MilestoneTask[];
      checkIns?: CheckInEntry[];
      checkInInput?: {
        energyLevel: number;
        confidenceLevel: number;
        hoursInvested: number;
        wins: string;
        blockers: string;
      };
    };

    if (!body?.profile || !body?.checkInInput) {
      res.status(400).json({ error: 'Student profile and checkInInput are required.' });
      return;
    }

    const { profile, checkInInput } = body;
    const memories = Array.isArray(body.memories) ? body.memories : [];
    const tasks = Array.isArray(body.tasks) ? body.tasks : [];
    const checkIns = Array.isArray(body.checkIns) ? body.checkIns : [];

    const ai = getGeminiClient();
    const context = buildStudentContextBlock(profile, memories, tasks, checkIns);

    const prompt = [
      context,
      ``,
      `NEW WEEKLY CHECK-IN JUST SUBMITTED:`,
      `- Energy Level: ${checkInInput.energyLevel}/5`,
      `- Confidence Toward Goal: ${checkInInput.confidenceLevel}/5`,
      `- Hours Invested This Week: ${checkInInput.hoursInvested}h (Budget: ${profile.weeklyHoursBudget}h)`,
      `- Wins / Progress: ${checkInInput.wins || 'None noted'}`,
      `- Blockers / Friction: ${checkInInput.blockers || 'None noted'}`,
      ``,
      `Provide:`,
      `1. reflection: 2-3 warm, perceptive sentences responding directly to their wins, blockers, and energy level.`,
      `2. suggestedFocusAdjustment: 1 concrete pacing or strategy adjustment for the coming week.`,
      `3. memoryInsight: Optional concise 1-sentence insight worth remembering about how they work or what slows them down (or empty string if nothing new).`,
      `4. briefHeadline: Updated short motivational/grounded headline for their Today view.`,
      `5. briefGuidance: Updated 2-sentence Today guidance reflecting this check-in.`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction:
          'You are Wayfinder, a perceptive personal career companion helping a student stay steady and adaptable toward their career goal. Respond in structured JSON.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reflection: { type: Type.STRING },
            suggestedFocusAdjustment: { type: Type.STRING },
            memoryInsight: { type: Type.STRING },
            memoryCategory: {
              type: Type.STRING,
              description: 'strength, blocker, preference, or goal_context',
            },
            briefHeadline: { type: Type.STRING },
            briefGuidance: { type: Type.STRING },
          },
          required: [
            'reflection',
            'suggestedFocusAdjustment',
            'briefHeadline',
            'briefGuidance',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      reflection?: string;
      suggestedFocusAdjustment?: string;
      memoryInsight?: string;
      memoryCategory?: string;
      briefHeadline?: string;
      briefGuidance?: string;
    };

    const validCategories = new Set(['strength', 'blocker', 'preference', 'goal_context']);
    const now = new Date().toISOString();

    const newMemory: CompanionMemory | null = parsed.memoryInsight?.trim()
      ? {
          id: `mem-${Date.now()}`,
          category: validCategories.has(parsed.memoryCategory ?? '')
            ? (parsed.memoryCategory as CompanionMemory['category'])
            : 'preference',
          content: parsed.memoryInsight.trim(),
          source: 'check_in',
          createdAt: now,
        }
      : null;

    res.json({
      reflection:
        parsed.reflection?.trim() ||
        'Solid reflection. Keeping an honest pulse on your energy is how you avoid burnout.',
      suggestedFocusAdjustment:
        parsed.suggestedFocusAdjustment?.trim() ||
        'Protect one focused 90-minute block this week for your top milestone.',
      newMemory,
      brief: {
        headline: parsed.briefHeadline?.trim() || `Steady momentum toward ${profile.targetRole}`,
        guidance:
          parsed.briefGuidance?.trim() ||
          'Pick one small deliverable from your active phase and finish it before adding anything new.',
        checkInPrompt: 'How did your revised pace feel after this week?',
        generatedAt: now,
      },
    });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/companion/brief', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      profile?: StudentProfile;
      memories?: CompanionMemory[];
      tasks?: MilestoneTask[];
      checkIns?: CheckInEntry[];
    };

    if (!body?.profile) {
      res.status(400).json({ error: 'Student profile is required.' });
      return;
    }

    const ai = getGeminiClient();
    const context = buildStudentContextBlock(
      body.profile,
      Array.isArray(body.memories) ? body.memories : [],
      Array.isArray(body.tasks) ? body.tasks : [],
      Array.isArray(body.checkIns) ? body.checkIns : [],
    );

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: `${context}\n\nGenerate a fresh, hyper-specific Companion Brief for today based on their current progress and memories.`,
      config: {
        systemInstruction:
          'You are Wayfinder, a personal student career companion. Return structured JSON with a crisp headline (under 10 words), 2 sentences of concrete guidance referencing their actual next step, and 1 thoughtful check-in prompt.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            guidance: { type: Type.STRING },
            recommendedTaskTitle: { type: Type.STRING },
            checkInPrompt: { type: Type.STRING },
          },
          required: ['headline', 'guidance', 'checkInPrompt'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      headline?: string;
      guidance?: string;
      recommendedTaskTitle?: string;
      checkInPrompt?: string;
    };

    res.json({
      headline: parsed.headline?.trim() || `Next step toward ${body.profile.targetRole}`,
      guidance:
        parsed.guidance?.trim() ||
        'Focus on completing your top priority milestone before expanding into new applications.',
      recommendedTaskTitle: parsed.recommendedTaskTitle,
      checkInPrompt:
        parsed.checkInPrompt?.trim() || 'What is the one thing making your next milestone feel heavy or unclear?',
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Wayfinder server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
