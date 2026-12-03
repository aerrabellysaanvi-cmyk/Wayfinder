import React, { useState } from 'react';
import { Check, Loader2, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import type { CompanionMemory, MemoryCategory, StudentProfile } from '../types/career';

interface ProfileMemoryViewProps {
  profile: StudentProfile;
  memories: CompanionMemory[];
  isRegenerating: boolean;
  onUpdateProfile: (updated: StudentProfile) => void;
  onRegenerateRoadmap: () => Promise<void>;
  onAddMemory: (category: MemoryCategory, content: string) => void;
  onDeleteMemory: (id: string) => void;
}

const CATEGORY_LABELS: Record<MemoryCategory, string> = {
  strength: 'Strength',
  blocker: 'Friction point',
  preference: 'Working preference',
  goal_context: 'Goal context',
};

export const ProfileMemoryView: React.FC<ProfileMemoryViewProps> = ({
  profile,
  memories,
  isRegenerating,
  onUpdateProfile,
  onRegenerateRoadmap,
  onAddMemory,
  onDeleteMemory,
}) => {
  const [name, setName] = useState(profile.name);
  const [major, setMajor] = useState(profile.major);
  const [academicYear, setAcademicYear] = useState(profile.academicYear);
  const [university, setUniversity] = useState(profile.university);
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [targetTimeline, setTargetTimeline] = useState(profile.targetTimeline);
  const [weeklyHoursBudget, setWeeklyHoursBudget] = useState(profile.weeklyHoursBudget);
  const [learningStyle, setLearningStyle] = useState(profile.learningStyle);
  const [strengths, setStrengths] = useState<string[]>(profile.strengths);
  const [skillGaps, setSkillGaps] = useState<string[]>(profile.skillGaps);
  const [experiences, setExperiences] = useState<string[]>(profile.experiences);

  const [newStrength, setNewStrength] = useState('');
  const [newGap, setNewGap] = useState('');
  const [newExp, setNewExp] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const [memCategory, setMemCategory] = useState<MemoryCategory>('preference');
  const [memContent, setMemContent] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name: name.trim() || profile.name,
      major: major.trim() || profile.major,
      academicYear: academicYear.trim() || profile.academicYear,
      university: university.trim(),
      targetRole: targetRole.trim() || profile.targetRole,
      targetTimeline: targetTimeline.trim() || profile.targetTimeline,
      weeklyHoursBudget: Math.max(1, Math.min(40, Number(weeklyHoursBudget) || 5)),
      learningStyle: learningStyle.trim() || profile.learningStyle,
      strengths,
      skillGaps,
      experiences,
      updatedAt: new Date().toISOString(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleCreateMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memContent.trim()) return;
    onAddMemory(memCategory, memContent.trim());
    setMemContent('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Student Dossier Editor */}
      <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">Student Dossier</p>
            <h1 className="mt-1 font-display text-xl font-semibold text-slate-900">
              Your academic & career profile
            </h1>
          </div>
          <button
            type="button"
            onClick={() => void onRegenerateRoadmap()}
            disabled={isRegenerating}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {isRegenerating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Rebuilding roadmap...</span>
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Rebuild roadmap from profile</span>
              </>
            )}
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700">
                Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-year" className="block text-xs font-medium text-slate-700">
                Academic year
              </label>
              <input
                id="prof-year"
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-major" className="block text-xs font-medium text-slate-700">
                Major
              </label>
              <input
                id="prof-major"
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-uni" className="block text-xs font-medium text-slate-700">
                School / Program
              </label>
              <input
                id="prof-uni"
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-role" className="block text-xs font-medium text-slate-700">
                Target role
              </label>
              <input
                id="prof-role"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-timeline" className="block text-xs font-medium text-slate-700">
                Target timeline
              </label>
              <input
                id="prof-timeline"
                type="text"
                value={targetTimeline}
                onChange={(e) => setTargetTimeline(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-hours" className="block text-xs font-medium text-slate-700">
                Weekly prep hours
              </label>
              <input
                id="prof-hours"
                type="number"
                min={1}
                max={40}
                value={weeklyHoursBudget}
                onChange={(e) => setWeeklyHoursBudget(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-style" className="block text-xs font-medium text-slate-700">
                Learning preference
              </label>
              <input
                id="prof-style"
                type="text"
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Strengths */}
          <div>
            <label htmlFor="prof-strength-input" className="block text-xs font-medium text-slate-700">
              Strengths
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="prof-strength-input"
                type="text"
                value={newStrength}
                onChange={(e) => setNewStrength(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newStrength.trim()) {
                      setStrengths((prev) => [...prev, newStrength.trim()]);
                      setNewStrength('');
                    }
                  }
                }}
                placeholder="Add a skill or strength"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (newStrength.trim()) {
                    setStrengths((prev) => [...prev, newStrength.trim()]);
                    setNewStrength('');
                  }
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-slate-700 hover:bg-slate-50"
                aria-label="Add strength"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {strengths.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStrengths((prev) => prev.filter((x) => x !== s))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:border-slate-300"
                >
                  {s}
                  <X className="h-3 w-3 text-slate-400" />
                </button>
              ))}
            </div>
          </div>

          {/* Skill Gaps */}
          <div>
            <label htmlFor="prof-gap-input" className="block text-xs font-medium text-slate-700">
              Skills in progress / gaps
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="prof-gap-input"
                type="text"
                value={newGap}
                onChange={(e) => setNewGap(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newGap.trim()) {
                      setSkillGaps((prev) => [...prev, newGap.trim()]);
                      setNewGap('');
                    }
                  }
                }}
                placeholder="Add an area you want to build"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (newGap.trim()) {
                    setSkillGaps((prev) => [...prev, newGap.trim()]);
                    setNewGap('');
                  }
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-slate-700 hover:bg-slate-50"
                aria-label="Add skill gap"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {skillGaps.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSkillGaps((prev) => prev.filter((x) => x !== g))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:border-slate-300"
                >
                  {g}
                  <X className="h-3 w-3 text-slate-400" />
                </button>
              ))}
            </div>
          </div>

          {/* Experiences */}
          <div>
            <label htmlFor="prof-exp-input" className="block text-xs font-medium text-slate-700">
              Projects, coursework & campus leadership
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="prof-exp-input"
                type="text"
                value={newExp}
                onChange={(e) => setNewExp(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newExp.trim()) {
                      setExperiences((prev) => [...prev, newExp.trim()]);
                      setNewExp('');
                    }
                  }
                }}
                placeholder="Add a class project, internship, or campus role"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (newExp.trim()) {
                    setExperiences((prev) => [...prev, newExp.trim()]);
                    setNewExp('');
                  }
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-slate-700 hover:bg-slate-50"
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
                    <span>{exp}</span>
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

          <div className="pt-3 flex items-center justify-between border-t border-slate-200">
            <span className="text-xs text-emerald-700 font-medium">
              {savedNotice && (
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" />
                  Profile saved
                </span>
              )}
            </span>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors"
            >
              Save dossier
            </button>
          </div>
        </form>
      </section>

      {/* Right: Living Memory Bank */}
      <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-6">
        <div>
          <div className="pb-4 border-b border-slate-200">
            <p className="text-xs font-medium text-slate-500">Living Companion Memory</p>
            <h2 className="mt-1 font-display text-lg font-semibold text-slate-900">
              What Wayfinder remembers
            </h2>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              These notes are shared with your mentor on every conversation and check-in. Remove or add anything anytime.
            </p>
          </div>

          <form onSubmit={handleCreateMemory} className="mt-4 space-y-2.5 pb-5 border-b border-slate-200">
            <div className="flex gap-2">
              <select
                value={memCategory}
                onChange={(e) => setMemCategory(e.target.value as MemoryCategory)}
                aria-label="Memory category"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                <option value="preference">Preference</option>
                <option value="strength">Strength</option>
                <option value="blocker">Friction point</option>
                <option value="goal_context">Goal context</option>
              </select>
              <input
                type="text"
                value={memContent}
                onChange={(e) => setMemContent(e.target.value)}
                placeholder="Teach Wayfinder something about you..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!memContent.trim()}
                className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                Add note
              </button>
            </div>
          </form>

          {memories.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {memories.map((mem) => (
                <div key={mem.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">
                        {CATEGORY_LABELS[mem.category]}
                      </span>{' '}
                      <span aria-hidden="true">·</span>{' '}
                      <span>{mem.source.replace('_', ' ')}</span>
                    </p>
                    <p className="mt-1 text-sm text-slate-800 leading-relaxed">{mem.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMemory(mem.id)}
                    className="rounded-md p-1.5 text-slate-400 hover:text-red-600 transition-colors shrink-0"
                    aria-label="Delete memory"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-sm text-slate-500 text-center">
              No saved companion memories yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
