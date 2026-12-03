import React, { useState } from 'react';
import { CalendarCheck, Loader2 } from 'lucide-react';
import type { CheckInEntry, StudentProfile } from '../types/career';

interface CheckInsViewProps {
  profile: StudentProfile;
  checkIns: CheckInEntry[];
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmitCheckIn: (input: {
    energyLevel: number;
    confidenceLevel: number;
    hoursInvested: number;
    wins: string;
    blockers: string;
  }) => Promise<void>;
}

export const CheckInsView: React.FC<CheckInsViewProps> = ({
  profile,
  checkIns,
  isSubmitting,
  errorMessage,
  onSubmitCheckIn,
}) => {
  const [energyLevel, setEnergyLevel] = useState(3);
  const [confidenceLevel, setConfidenceLevel] = useState(profile.currentConfidence);
  const [hoursInvested, setHoursInvested] = useState(profile.weeklyHoursBudget);
  const [wins, setWins] = useState('');
  const [blockers, setBlockers] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!wins.trim() && !blockers.trim()) || isSubmitting) return;
    await onSubmitCheckIn({
      energyLevel,
      confidenceLevel,
      hoursInvested: Math.max(0, Number(hoursInvested) || 0),
      wins: wins.trim(),
      blockers: blockers.trim(),
    });
    setWins('');
    setBlockers('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Check-In Submission Form */}
      <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 self-start">
        <div className="pb-4 border-b border-slate-200">
          <p className="text-xs font-medium text-slate-500">Weekly Recalibration</p>
          <h1 className="mt-1 font-display text-xl font-semibold text-slate-900">
            Log a progress check-in
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Wayfinder adjusts your guidance and remembers patterns from how your week actually went.
          </p>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Energy this week
              </label>
              <div className="mt-1.5 grid grid-cols-5 gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setEnergyLevel(n)}
                    className={`rounded-md border py-1.5 text-xs font-mono tabular-nums transition-colors ${
                      energyLevel === n
                        ? 'border-blue-700 bg-blue-50 text-blue-800 font-semibold'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Goal confidence
              </label>
              <div className="mt-1.5 grid grid-cols-5 gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setConfidenceLevel(n)}
                    className={`rounded-md border py-1.5 text-xs font-mono tabular-nums transition-colors ${
                      confidenceLevel === n
                        ? 'border-blue-700 bg-blue-50 text-blue-800 font-semibold'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="hours-invested" className="block text-xs font-medium text-slate-700">
              Hours invested (Budget: <span className="font-mono tabular-nums">{profile.weeklyHoursBudget}h</span>)
            </label>
            <input
              id="hours-invested"
              type="number"
              step="0.5"
              min={0}
              max={60}
              value={hoursInvested}
              onChange={(e) => setHoursInvested(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="checkin-wins" className="block text-xs font-medium text-slate-700">
              Wins or progress made
            </label>
            <textarea
              id="checkin-wins"
              rows={3}
              value={wins}
              onChange={(e) => setWins(e.target.value)}
              placeholder="What moved forward, even if small?"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="checkin-blockers" className="block text-xs font-medium text-slate-700">
              Friction, blockers, or worries
            </label>
            <textarea
              id="checkin-blockers"
              rows={3}
              value={blockers}
              onChange={(e) => setBlockers(e.target.value)}
              placeholder="What felt heavy, confusing, or hard to start?"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={(!wins.trim() && !blockers.trim()) || isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing check-in...</span>
              </>
            ) : (
              <>
                <CalendarCheck className="h-4 w-4" />
                <span>Save & get companion reflection</span>
              </>
            )}
          </button>
        </form>
      </section>

      {/* Right: Check-In History */}
      <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Reflection history
          </h2>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {checkIns.length} {checkIns.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {checkIns.length > 0 ? (
          <div className="divide-y divide-slate-200">
            {checkIns.map((entry) => (
              <article key={entry.id} className="py-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                  <span className="font-sans font-semibold text-slate-900">{entry.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>Energy {entry.energyLevel}/5</span>
                  <span aria-hidden="true">·</span>
                  <span>Confidence {entry.confidenceLevel}/5</span>
                  <span aria-hidden="true">·</span>
                  <span>{entry.hoursInvested}h invested</span>
                </div>

                {entry.wins && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Wins</p>
                    <p className="mt-0.5 text-sm text-slate-800">{entry.wins}</p>
                  </div>
                )}

                {entry.blockers && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Blockers</p>
                    <p className="mt-0.5 text-sm text-slate-800">{entry.blockers}</p>
                  </div>
                )}

                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
                  <p className="text-xs font-semibold text-blue-800">Wayfinder reflection</p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {entry.companionReflection}
                  </p>
                  {entry.suggestedFocusAdjustment && (
                    <p className="text-xs text-slate-600 pt-1 border-t border-slate-200">
                      Next week adjustment: {entry.suggestedFocusAdjustment}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-900">No check-ins logged yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Submit your first weekly check-in on the left to track energy, wins, and adaptive next steps.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
