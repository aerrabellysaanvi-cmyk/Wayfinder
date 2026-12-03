import React, { useState } from 'react';
import { ArrowRight, BookOpen, Compass, Loader2, Plus, Sparkles, X } from 'lucide-react';
import { STUDENT_PRESETS, type StudentPreset } from '../data/presets';
import type { StudentProfile } from '../types/career';

interface OnboardingFlowProps {
  onCreateCustomProfile: (profile: StudentProfile) => Promise<void>;
  onSelectPreset: (preset: StudentPreset) => void;
  isGenerating: boolean;
  errorMessage: string | null;
}

const LEARNING_STYLES = [
  'Hands-on projects & real builds',
  'Structured checklists & weekly milestones',
  'Mock interviews & verbal walkthroughs',
  'Case studies & deep reading',
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  onCreateCustomProfile,
  onSelectPreset,
  isGenerating,
  errorMessage,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [imgError, setImgError] = useState(false);

  const [name, setName] = useState('');
  const [major, setMajor] = useState('');
  const [academicYear, setAcademicYear] = useState('Junior (Class of 2027)');
  const [university, setUniversity] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [targetTimeline, setTargetTimeline] = useState('Summer 2027 Internship');

  const [weeklyHoursBudget, setWeeklyHoursBudget] = useState(6);
  const [learningStyle, setLearningStyle] = useState(LEARNING_STYLES[0]);
  const [currentConfidence, setCurrentConfidence] = useState(3);

  const [strengthInput, setStrengthInput] = useState('');
  const [strengths, setStrengths] = useState<string[]>([]);
  const [gapInput, setGapInput] = useState('');
  const [skillGaps, setSkillGaps] = useState<string[]>([]);
  const [experienceInput, setExperienceInput] = useState('');
  const [experiences, setExperiences] = useState<string[]>([]);

  const canAdvanceStep1 = name.trim().length > 0 && major.trim().length > 0 && targetRole.trim().length > 0;

  const addToken = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    clear: React.Dispatch<React.SetStateAction<string>>,
  ) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setter((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    clear('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdvanceStep1 || isGenerating) return;

    const now = new Date().toISOString();
    const profile: StudentProfile = {
      id: `student-${Date.now()}`,
      name: name.trim(),
      major: major.trim(),
      academicYear: academicYear.trim() || 'Undergraduate',
      university: university.trim(),
      targetRole: targetRole.trim(),
      targetTimeline: targetTimeline.trim() || 'Next recruiting cycle',
      weeklyHoursBudget: Math.max(1, Math.min(40, Number(weeklyHoursBudget) || 5)),
      learningStyle,
      currentConfidence,
      strengths: strengths.length > 0 ? strengths : ['Curious learner'],
      skillGaps: skillGaps.length > 0 ? skillGaps : ['Role-specific portfolio proof'],
      experiences,
      createdAt: now,
      updatedAt: now,
    };

    await onCreateCustomProfile(profile);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Wayfinder
          </span>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#intake" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Student Intake
            </a>
            <a href="#presets" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Sample Profiles
            </a>
          </nav>
          <a
            href="#intake"
            className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            Start Plan
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Editorial Visual & Value Context */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="relative h-64 lg:h-72 w-full bg-slate-900 overflow-hidden">
              {!imgError ? (
                <img
                  src="/src/assets/images/career_horizon_study_1796282221393.jpg"
                  alt="Sunlit university library desk with notebook and compass"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-900 text-slate-300">
                  <Compass className="h-12 w-12" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <p className="text-xs font-medium text-slate-200">
                  Personal Career Companion
                </p>
                <h1 className="mt-1.5 font-display text-2xl font-semibold leading-tight text-white">
                  A mentor that learns your pace and remembers your goal.
                </h1>
              </div>
            </div>

            <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-4">
                  <p className="text-sm font-semibold text-slate-900">01. Tailored to your coursework and hours</p>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    Share your major, classes, projects, and weekly bandwidth so milestones fit alongside exams.
                  </p>
                </div>
                <div className="border-b border-slate-100 pb-4">
                  <p className="text-sm font-semibold text-slate-900">02. Living memory across conversations</p>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    Every check-in and coaching session updates what Wayfinder knows about your strengths and friction.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">03. One clear next step at a time</p>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    Practice interviews, frame class projects for resumes, and recalibrate without burning out.
                  </p>
                </div>
              </div>

              <div id="presets" className="pt-4 border-t border-slate-200">
                <p className="text-xs font-medium text-slate-500">
                  Or preview immediately with a sample student
                </p>
                <div className="mt-3 space-y-2">
                  {STUDENT_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onSelectPreset(preset)}
                      disabled={isGenerating}
                      className="w-full text-left rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 hover:border-blue-600 hover:bg-white transition-colors disabled:opacity-60"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-slate-900">{preset.label}</span>
                        <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{preset.summary}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Student Intake Form */}
          <div id="intake" className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 lg:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <p className="text-xs font-medium text-slate-500 tabular-nums">
                    Step {step} of 2 · Student Intake
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">
                    {step === 1 ? 'Where are you starting from?' : 'How do you work best?'}
                  </h2>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      step === 1 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    1. Background & Goal
                  </button>
                  <button
                    type="button"
                    onClick={() => canAdvanceStep1 && setStep(2)}
                    disabled={!canAdvanceStep1}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                      step === 2 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    2. Skills & Rhythm
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {step === 1 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="student-name" className="block text-sm font-medium text-slate-700">
                          First name or nickname
                        </label>
                        <input
                          id="student-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g., Jordan"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="student-year" className="block text-sm font-medium text-slate-700">
                          Academic year
                        </label>
                        <select
                          id="student-year"
                          value={academicYear}
                          onChange={(e) => setAcademicYear(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                        >
                          <option>Freshman (Class of 2029)</option>
                          <option>Sophomore (Class of 2028)</option>
                          <option>Junior (Class of 2027)</option>
                          <option>Senior (Class of 2026/2027)</option>
                          <option>Graduate / Master&apos;s Student</option>
                          <option>Recent Graduate</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="student-major" className="block text-sm font-medium text-slate-700">
                          Major or field of study
                        </label>
                        <input
                          id="student-major"
                          type="text"
                          required
                          value={major}
                          onChange={(e) => setMajor(e.target.value)}
                          placeholder="e.g., Computer Science & Economics"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="student-university" className="block text-sm font-medium text-slate-700">
                          School or program (optional)
                        </label>
                        <input
                          id="student-university"
                          type="text"
                          value={university}
                          onChange={(e) => setUniversity(e.target.value)}
                          placeholder="e.g., UC Berkeley"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="target-role" className="block text-sm font-medium text-slate-700">
                          Career goal or target role
                        </label>
                        <input
                          id="target-role"
                          type="text"
                          required
                          value={targetRole}
                          onChange={(e) => setTargetRole(e.target.value)}
                          placeholder="e.g., Product Analyst in Fintech"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="target-timeline" className="block text-sm font-medium text-slate-700">
                          Target timeline
                        </label>
                        <input
                          id="target-timeline"
                          type="text"
                          value={targetTimeline}
                          onChange={(e) => setTargetTimeline(e.target.value)}
                          placeholder="e.g., Summer 2027 Internship"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-end">
                      <button
                        type="button"
                        disabled={!canAdvanceStep1}
                        onClick={() => setStep(2)}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                      >
                        Continue to skills & rhythm
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="weekly-hours" className="block text-sm font-medium text-slate-700">
                          Weekly hours for career prep: <span className="font-mono tabular-nums text-slate-900">{weeklyHoursBudget}h</span>
                        </label>
                        <input
                          id="weekly-hours"
                          type="range"
                          min={2}
                          max={20}
                          value={weeklyHoursBudget}
                          onChange={(e) => setWeeklyHoursBudget(Number(e.target.value))}
                          className="mt-3 w-full accent-blue-700"
                        />
                        <div className="mt-1 flex justify-between text-xs text-slate-500 tabular-nums">
                          <span>2 hrs/wk</span>
                          <span>10 hrs/wk</span>
                          <span>20 hrs/wk</span>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="confidence-select" className="block text-sm font-medium text-slate-700">
                          Current readiness confidence
                        </label>
                        <div className="mt-2 grid grid-cols-5 gap-1.5" id="confidence-select">
                          {[1, 2, 3, 4, 5].map((val) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setCurrentConfidence(val)}
                              className={`rounded-lg border py-2 text-xs font-medium tabular-nums transition-colors ${
                                currentConfidence === val
                                  ? 'border-blue-700 bg-blue-50 text-blue-800'
                                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                              }`}
                            >
                              {val}/5
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="learning-style" className="block text-sm font-medium text-slate-700">
                        How do you learn and build momentum best?
                      </label>
                      <select
                        id="learning-style"
                        value={learningStyle}
                        onChange={(e) => setLearningStyle(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      >
                        {LEARNING_STYLES.map((style) => (
                          <option key={style} value={style}>
                            {style}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="strength-input" className="block text-sm font-medium text-slate-700">
                          Current strengths
                        </label>
                        <div className="mt-1.5 flex gap-2">
                          <input
                            id="strength-input"
                            type="text"
                            value={strengthInput}
                            onChange={(e) => setStrengthInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addToken(strengthInput, setStrengths, setStrengthInput);
                              }
                            }}
                            placeholder="e.g., Python, SQL, writing"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => addToken(strengthInput, setStrengths, setStrengthInput)}
                            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
                            aria-label="Add strength"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        {strengths.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {strengths.map((item) => (
                              <button
                                key={item}
                                type="button"
                                onClick={() => setStrengths((prev) => prev.filter((x) => x !== item))}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:border-slate-300"
                              >
                                {item}
                                <X className="h-3 w-3 text-slate-400" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <label htmlFor="gap-input" className="block text-sm font-medium text-slate-700">
                          Areas you want help building
                        </label>
                        <div className="mt-1.5 flex gap-2">
                          <input
                            id="gap-input"
                            type="text"
                            value={gapInput}
                            onChange={(e) => setGapInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addToken(gapInput, setSkillGaps, setGapInput);
                              }
                            }}
                            placeholder="e.g., Case interviews, portfolio"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => addToken(gapInput, setSkillGaps, setGapInput)}
                            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
                            aria-label="Add skill gap"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        {skillGaps.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {skillGaps.map((item) => (
                              <button
                                key={item}
                                type="button"
                                onClick={() => setSkillGaps((prev) => prev.filter((x) => x !== item))}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:border-slate-300"
                              >
                                {item}
                                <X className="h-3 w-3 text-slate-400" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="experience-input" className="block text-sm font-medium text-slate-700">
                        Notable projects, coursework, or campus roles (optional)
                      </label>
                      <div className="mt-1.5 flex gap-2">
                        <input
                          id="experience-input"
                          type="text"
                          value={experienceInput}
                          onChange={(e) => setExperienceInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addToken(experienceInput, setExperiences, setExperienceInput);
                            }
                          }}
                          placeholder="e.g., Built an econometrics capstone predicting transit delays"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => addToken(experienceInput, setExperiences, setExperienceInput)}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
                          aria-label="Add experience"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      {experiences.length > 0 && (
                        <ul className="mt-2 space-y-1.5">
                          {experiences.map((exp) => (
                            <li
                              key={exp}
                              className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
                            >
                              <span className="truncate">{exp}</span>
                              <button
                                type="button"
                                onClick={() => setExperiences((prev) => prev.filter((x) => x !== exp))}
                                className="text-slate-400 hover:text-slate-700 shrink-0"
                                aria-label="Remove experience"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={isGenerating}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Designing your roadmap...
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-4 w-4" />
                            Build my career roadmap
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </form>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
              <BookOpen className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>Your profile, memories, and roadmap stay saved locally in your browser and inform every mentoring session.</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
