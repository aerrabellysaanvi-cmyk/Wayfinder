import type {
  CheckInEntry,
  CompanionBrief,
  CompanionMemory,
  MilestoneTask,
  StudentProfile,
} from '../types/career';

export interface StudentPreset {
  label: string;
  summary: string;
  profile: Omit<StudentProfile, 'id' | 'createdAt' | 'updatedAt'>;
  starterTasks: Array<Omit<MilestoneTask, 'id'>>;
  starterMemories: Array<Omit<CompanionMemory, 'id' | 'createdAt'>>;
  starterCheckIn: Omit<CheckInEntry, 'id'>;
  starterBrief: Omit<CompanionBrief, 'generatedAt'>;
}

export const STUDENT_PRESETS: StudentPreset[] = [
  {
    label: 'CS Junior · Product & Systems',
    summary: 'Targeting Summer 2027 Product Engineer / Technical PM internship',
    profile: {
      name: 'Maya Lin',
      major: 'Computer Science & Design',
      academicYear: 'Junior (Class of 2027)',
      university: 'University of Washington',
      targetRole: 'Product Engineer in Climate Tech',
      targetTimeline: 'Summer 2027 Internship',
      weeklyHoursBudget: 6,
      learningStyle: 'Hands-on building & structured critique',
      currentConfidence: 3,
      strengths: ['React & TypeScript', 'User interviewing', 'Campus hackathon leadership'],
      skillGaps: ['System architecture tradeoffs', 'Quantified resume framing', 'Cold alumni outreach'],
      experiences: [
        'Led 4-person student team building a campus transit tracker',
        'Teaching assistant for Intro to Human-Computer Interaction',
      ],
    },
    starterTasks: [
      {
        phase: 'Foundation',
        title: 'Reframe transit tracker project into impact metrics',
        description: 'Document latency improvements, user adoption numbers, and architectural tradeoffs from your 4-person build.',
        whyItMatters: 'Climate tech hiring teams look for engineers who connect technical choices directly to user outcomes.',
        estimatedHours: 3,
        status: 'in_progress',
        priority: 'focus',
        dueWindow: 'This week',
      },
      {
        phase: 'Foundation',
        title: 'Map 12 target climate-software teams hiring interns',
        description: 'Shortlist Series A–C teams working on grid telemetry, carbon accounting, or mobility software.',
        whyItMatters: 'Focused targeting prevents spray-and-pray applications during midterms.',
        estimatedHours: 2,
        status: 'todo',
        priority: 'standard',
        dueWindow: 'Weeks 2–3',
      },
      {
        phase: 'Projects & Proof',
        title: 'Ship a lightweight grid-load visualizer case study',
        description: 'Build a public interactive dataset explorer with a 1-page design rationale writeup.',
        whyItMatters: 'Demonstrates domain curiosity in energy & climate data alongside frontend craft.',
        estimatedHours: 6,
        status: 'todo',
        priority: 'standard',
        dueWindow: 'Weeks 3–5',
      },
      {
        phase: 'Outreach & Network',
        title: 'Send 4 thoughtful alumni coffee-chat notes',
        description: 'Reach out to UW alumni working in climate product engineering with one specific question about their stack.',
        whyItMatters: 'Warm referrals raise internship callback rates far more than cold portals.',
        estimatedHours: 2,
        status: 'todo',
        priority: 'standard',
        dueWindow: 'Month 2',
      },
      {
        phase: 'Interview Readiness',
        title: 'Run 2 product-engineering walkthrough drills',
        description: 'Practice explaining API design, state management, and user tradeoffs aloud in under 4 minutes.',
        whyItMatters: 'Bridges your TA communication skills with technical interview pacing.',
        estimatedHours: 3,
        status: 'todo',
        priority: 'standard',
        dueWindow: 'Month 3',
      },
    ],
    starterMemories: [
      {
        category: 'strength',
        content: 'Strong natural communicator from HCI TA experience; excels when framing user problems.',
        source: 'onboarding',
      },
      {
        category: 'preference',
        content: 'Works best with 6 focused hours per week protected around lab deadlines.',
        source: 'onboarding',
      },
      {
        category: 'blocker',
        content: 'Tends to understate engineering scope on resume bullets and hesitates on cold outreach.',
        source: 'onboarding',
      },
    ],
    starterCheckIn: {
      date: '2026-11-26',
      energyLevel: 4,
      confidenceLevel: 3,
      hoursInvested: 4.5,
      wins: 'Finished organizing HCI TA feedback notes and pulled Git commit stats from the transit project.',
      blockers: 'Unsure how to quantify impact when the app only had ~180 student testers.',
      companionReflection:
        'A 180-student pilot is real production feedback—focus on completion rate, bug triage speed, and design iterations rather than vanity scale.',
      suggestedFocusAdjustment:
        'Keep this week scoped to two crisp resume bullets before starting your climate data build.',
    },
    starterBrief: {
      headline: 'Turn your campus transit build into proof',
      guidance:
        'You already have real leadership and shipping experience from your 4-person transit app. Spend 3 hours this week turning its architecture decisions and 180-user pilot into sharp portfolio framing.',
      recommendedTaskTitle: 'Reframe transit tracker project into impact metrics',
      checkInPrompt: 'Which part of your transit tracker build are you proudest of technically?',
    },
  },
  {
    label: 'Bioengineering Senior · R&D & MedTech',
    summary: 'Preparing for Full-Time May 2027 Medical Device R&D roles',
    profile: {
      name: 'Devon Patel',
      major: 'Biomedical Engineering',
      academicYear: 'Senior (Class of 2027)',
      university: 'Georgia Tech',
      targetRole: 'Medical Device R&D Engineer',
      targetTimeline: 'Full-Time May 2027',
      weeklyHoursBudget: 7,
      learningStyle: 'Lab case breakdowns & structured checklists',
      currentConfidence: 4,
      strengths: ['SolidWorks CAD', 'Wet-lab testing protocols', 'FDA Class II design controls'],
      skillGaps: ['Design-for-manufacturing stories', 'Behavioral STAR conciseness', 'Industry recruiter networking'],
      experiences: [
        'Senior capstone designing a wearable tremor-dampening brace',
        'Summer undergraduate research assistant in biomechanics lab',
      ],
    },
    starterTasks: [
      {
        phase: 'Foundation',
        title: 'Create a 3-slide visual portfolio for your capstone brace',
        description: 'Highlight CAD iterations, tolerance analysis, and benchtop verification test results.',
        whyItMatters: 'MedTech R&D interviews almost always ask candidates to walk through a physical design artifact.',
        estimatedHours: 4,
        status: 'in_progress',
        priority: 'focus',
        dueWindow: 'This week',
      },
      {
        phase: 'Projects & Proof',
        title: 'Document one failure mode & redesign cycle',
        description: 'Write a crisp 1-page breakdown of a material or tolerance failure you caught and fixed.',
        whyItMatters: 'Shows engineering maturity around verification & validation rather than just final aesthetics.',
        estimatedHours: 3,
        status: 'todo',
        priority: 'standard',
        dueWindow: 'Weeks 2–3',
      },
      {
        phase: 'Outreach & Network',
        title: 'Connect with 5 GT alumni in MedTech R&D rotational programs',
        description: 'Target engineers in early-career rotational cohorts at Boston Scientific, Stryker, or agile startups.',
        whyItMatters: 'Rotational programs open early in winter and rely heavily on alumni insights.',
        estimatedHours: 2,
        status: 'todo',
        priority: 'standard',
        dueWindow: 'Weeks 3–4',
      },
      {
        phase: 'Interview Readiness',
        title: 'Practice 3 behavioral stories on cross-functional tradeoffs',
        description: 'Trim lab narratives to 90-second STAR responses emphasizing testable hypotheses.',
        whyItMatters: 'Keeps technical depth punchy for hiring managers and manufacturing partners.',
        estimatedHours: 3,
        status: 'todo',
        priority: 'standard',
        dueWindow: 'Month 2',
      },
    ],
    starterMemories: [
      {
        category: 'strength',
        content: 'Deep hands-on verification and CAD credibility from senior capstone brace.',
        source: 'onboarding',
      },
      {
        category: 'blocker',
        content: 'Technical explanations sometimes run long without leading with the final test result.',
        source: 'onboarding',
      },
    ],
    starterCheckIn: {
      date: '2026-11-25',
      energyLevel: 4,
      confidenceLevel: 4,
      hoursInvested: 6,
      wins: 'Completed tolerance stack-up table for the wrist hinge assembly.',
      blockers: 'Need to translate academic lab terminology into manufacturing readiness language.',
      companionReflection:
        'Your tolerance analysis is gold for R&D teams. Pair every spec with why it reduces assembly risk or patient discomfort.',
      suggestedFocusAdjustment: 'Focus on exporting clean CAD renders for your 3-slide walkthrough.',
    },
    starterBrief: {
      headline: 'Lead with your capstone hardware walkthrough',
      guidance:
        'Your wearable brace capstone gives you tangible mechanical proof. Organize 3 clean visual slides showing iteration and benchtop validation so you are ready for R&D portfolio screens.',
      recommendedTaskTitle: 'Create a 3-slide visual portfolio for your capstone brace',
      checkInPrompt: 'Which engineering tradeoff in your capstone took the most testing to resolve?',
    },
  },
];
