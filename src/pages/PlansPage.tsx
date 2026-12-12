import { useState } from 'react';
import { motion } from 'motion/react';
import { Dumbbell, Utensils, Plus, Clock, Droplets, CheckSquare, Square } from 'lucide-react';
import { useGym } from '../context/GymContext';
import { Modal } from '../components/ui/Modal';

export function PlansPage() {
  const { workoutPlans, dietPlans, trainers, members, updateMemberPlan, addWorkoutPlan, addDietPlan } =
    useGym();

  const [tab, setTab] = useState<'workout' | 'diet'>('workout');
  const [selectedWorkoutId, setSelectedWorkoutId] = useState(workoutPlans[0]?.id || '');
  const [selectedDietId, setSelectedDietId] = useState(dietPlans[0]?.id || '');
  const [checkedExercises, setCheckedExercises] = useState<Record<string, boolean>>({});
  const [assignMemberId, setAssignMemberId] = useState(members[0]?.id || '');

  // Create Workout Plan modal
  const [createWorkoutOpen, setCreateWorkoutOpen] = useState(false);
  const [wpName, setWpName] = useState('');
  const [wpGoal, setWpGoal] = useState('Athletic Strength & Conditioning');
  const [wpLevel, setWpLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [wpWeeks, setWpWeeks] = useState(8);

  // Create Diet Plan modal
  const [createDietOpen, setCreateDietOpen] = useState(false);
  const [dpName, setDpName] = useState('');
  const [dpGoal, setDpGoal] = useState('Balanced Lean Recomposition');
  const [dpCalories, setDpCalories] = useState(2100);
  const [dpProtein, setDpProtein] = useState(145);

  const activeWorkout = workoutPlans.find((w) => w.id === selectedWorkoutId) || workoutPlans[0];
  const activeDiet = dietPlans.find((d) => d.id === selectedDietId) || dietPlans[0];

  const toggleExercise = (key: string) => {
    setCheckedExercises((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const totalExercisesInPlan =
    activeWorkout?.days.reduce((sum, d) => sum + d.exercises.length, 0) || 1;
  const completedCount = activeWorkout
    ? activeWorkout.days.reduce(
        (sum, d, dIdx) =>
          sum +
          d.exercises.filter((_, eIdx) => checkedExercises[`${activeWorkout.id}-${dIdx}-${eIdx}`])
            .length,
        0
      )
    : 0;
  const workoutCompletionPct = Math.round((completedCount / totalExercisesInPlan) * 100);

  const handleCreateWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    addWorkoutPlan({
      name: wpName,
      goal: wpGoal,
      level: wpLevel,
      durationWeeks: wpWeeks,
      createdByTrainerId: trainers[0]?.id || 'trn-1',
      days: [
        {
          dayLabel: 'Day 1 · Full Body Strength',
          focus: 'Compound Foundations',
          estimatedMinutes: 55,
          exercises: [
            { name: 'Barbell Back Squat', sets: 4, reps: '6–8', restSeconds: 120, instructions: 'Maintain upright chest and brace core.', muscleGroup: 'Legs' },
            { name: 'Dumbbell Bench Press', sets: 4, reps: '8–10', restSeconds: 90, instructions: 'Controlled 2-second descent.', muscleGroup: 'Chest' },
            { name: 'Bent-Over Barbell Row', sets: 3, reps: '10', restSeconds: 90, instructions: 'Pull toward lower ribs without jerking.', muscleGroup: 'Back' },
          ],
        },
      ],
    });
    setCreateWorkoutOpen(false);
    setWpName('');
  };

  const handleCreateDiet = (e: React.FormEvent) => {
    e.preventDefault();
    addDietPlan({
      name: dpName,
      goal: dpGoal,
      dailyCalories: dpCalories,
      proteinTarget: dpProtein,
      carbsTarget: Math.round((dpCalories * 0.4) / 4),
      fatsTarget: Math.round((dpCalories * 0.25) / 9),
      hydrationLiters: 3.5,
      trainerNotes: 'Focus on whole foods, steady hydration, and 30g+ protein per main meal.',
      createdByTrainerId: trainers[1]?.id || 'trn-2',
      meals: [
        { slot: 'Breakfast', timeWindow: '08:00 AM', calories: Math.round(dpCalories * 0.24), proteinGrams: Math.round(dpProtein * 0.24), carbsGrams: 48, fatsGrams: 14, items: ['Protein oatmeal bowl with berries & seeds', '3 boiled egg whites'], recommendation: 'Kickstarts daily protein synthesis.' },
        { slot: 'Lunch', timeWindow: '01:30 PM', calories: Math.round(dpCalories * 0.32), proteinGrams: Math.round(dpProtein * 0.32), carbsGrams: 70, fatsGrams: 18, items: ['170g grilled chicken or paneer tikka', 'Brown rice & cucumber salad'], recommendation: 'Balanced midday energy.' },
        { slot: 'Evening Snacks', timeWindow: '05:00 PM', calories: Math.round(dpCalories * 0.16), proteinGrams: Math.round(dpProtein * 0.18), carbsGrams: 30, fatsGrams: 9, items: ['Whey isolate shake + 1 banana'], recommendation: 'Pre-workout fuel.' },
        { slot: 'Dinner', timeWindow: '08:15 PM', calories: Math.round(dpCalories * 0.28), proteinGrams: Math.round(dpProtein * 0.26), carbsGrams: 45, fatsGrams: 16, items: ['160g grilled fish / tofu', 'Roasted vegetables & clear dal'], recommendation: 'Light, recovery-focused evening meal.' },
      ],
    });
    setCreateDietOpen(false);
    setDpName('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#151A19] tracking-tight">
            Workout &amp; Diet Programming
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Structured strength splits, daily meal timelines, and one-click assignment to any studio member.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex p-1 bg-zinc-200/80 rounded-lg">
            <button
              onClick={() => setTab('workout')}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === 'workout' ? 'bg-[#151A19] text-white' : 'text-zinc-600 hover:text-[#151A19]'
              }`}
            >
              <Dumbbell className="w-3.5 h-3.5" />
              Workout Plans ({workoutPlans.length})
            </button>
            <button
              onClick={() => setTab('diet')}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === 'diet' ? 'bg-[#151A19] text-white' : 'text-zinc-600 hover:text-[#151A19]'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              Diet Plans ({dietPlans.length})
            </button>
          </div>

          <button
            onClick={() => (tab === 'workout' ? setCreateWorkoutOpen(true) : setCreateDietOpen(true))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6347] hover:bg-[#E55036] text-white font-display font-bold text-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {tab === 'workout' ? 'New Workout Plan' : 'New Diet Plan'}
          </button>
        </div>
      </div>

      {tab === 'workout' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Plan Library Sidebar */}
          <div className="lg:col-span-4 space-y-3">
            {workoutPlans.map((wp) => {
              const active = wp.id === activeWorkout?.id;
              const author = trainers.find((t) => t.id === wp.createdByTrainerId);
              return (
                <button
                  key={wp.id}
                  onClick={() => setSelectedWorkoutId(wp.id)}
                  className={`w-full text-left p-5 rounded-xl border transition-colors ${
                    active
                      ? 'bg-[#151A19] text-white border-[#151A19]'
                      : 'bg-white text-[#151A19] border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <p className={`text-xs font-medium ${active ? 'text-[#FF6347]' : 'text-zinc-500'}`}>
                    {wp.level} · {wp.durationWeeks} Weeks
                  </p>
                  <h3 className="font-display font-bold text-base mt-1">{wp.name}</h3>
                  <p className={`text-xs mt-1 ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>
                    {wp.goal}
                  </p>
                  <p
                    className={`text-[11px] mt-3 pt-2.5 border-t ${
                      active ? 'border-white/10 text-zinc-400' : 'border-zinc-100 text-zinc-400'
                    }`}
                  >
                    Coach {author?.name || 'Shadozzz Staff'} · {wp.days.length} training days
                  </p>
                </button>
              );
            })}

            {/* Quick Assign Widget */}
            {activeWorkout && (
              <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
                <p className="text-xs font-bold text-[#151A19]">Assign Plan to Member</p>
                <select
                  value={assignMemberId}
                  onChange={(e) => setAssignMemberId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 bg-white"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.memberCode} — {m.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => updateMemberPlan(assignMemberId, activeWorkout.id, undefined, undefined)}
                  className="w-full py-2 rounded-lg bg-[#151A19] hover:bg-zinc-800 text-white text-xs font-semibold"
                >
                  Assign Selected Workout
                </button>
              </div>
            )}
          </div>

          {/* Workout Split Details */}
          {activeWorkout && (
            <div className="lg:col-span-8 space-y-5">
              {/* Completion Progress Banner */}
              <div className="bg-white border border-zinc-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-lg text-[#151A19]">
                    {activeWorkout.name}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">{activeWorkout.goal}</p>
                </div>
                <div className="sm:w-52 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">Session Preview Progress</span>
                    <span className="font-mono font-bold text-[#151A19] tabular-nums">
                      {workoutCompletionPct}%
                    </span>
                  </div>
                  <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                    <motion.div
                      animate={{ width: `${workoutCompletionPct}%` }}
                      className="h-full bg-[#151A19] rounded-full"
                    />
                  </div>
                </div>
              </div>

              {activeWorkout.days.map((day, dIdx) => (
                <div
                  key={day.dayLabel}
                  className="bg-white border border-zinc-200 rounded-xl overflow-hidden"
                >
                  <div className="px-6 py-4 bg-[#F5F2EA]/60 border-b border-zinc-200 flex items-center justify-between">
                    <div>
                      <h4 className="font-display font-bold text-sm text-[#151A19]">
                        {day.dayLabel}
                      </h4>
                      <p className="text-xs text-zinc-500">{day.focus}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-600 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {day.estimatedMinutes} min
                    </span>
                  </div>

                  <div className="divide-y divide-zinc-100">
                    {day.exercises.map((ex, eIdx) => {
                      const key = `${activeWorkout.id}-${dIdx}-${eIdx}`;
                      const checked = Boolean(checkedExercises[key]);
                      return (
                        <div
                          key={key}
                          onClick={() => toggleExercise(key)}
                          className={`px-6 py-4 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
                            checked ? 'bg-emerald-50/40' : 'hover:bg-zinc-50'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" />
                            )}
                            <div>
                              <p
                                className={`font-semibold text-sm ${
                                  checked ? 'line-through text-zinc-400' : 'text-[#151A19]'
                                }`}
                              >
                                {ex.name}
                              </p>
                              <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                                {ex.instructions}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0 space-y-0.5">
                            <p className="font-mono text-xs font-bold text-[#151A19] tabular-nums">
                              {ex.sets} sets × {ex.reps}
                            </p>
                            <p className="font-mono text-[11px] text-zinc-500 tabular-nums">
                              Rest {ex.restSeconds}s · {ex.muscleGroup}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* DIET PLANS */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            {dietPlans.map((dp) => {
              const active = dp.id === activeDiet?.id;
              return (
                <button
                  key={dp.id}
                  onClick={() => setSelectedDietId(dp.id)}
                  className={`w-full text-left p-5 rounded-xl border transition-colors ${
                    active
                      ? 'bg-[#151A19] text-white border-[#151A19]'
                      : 'bg-white text-[#151A19] border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <p className={`text-xs font-mono font-semibold tabular-nums ${active ? 'text-[#FF6347]' : 'text-emerald-700'}`}>
                    {dp.dailyCalories} kcal / day · {dp.proteinTarget}g Protein
                  </p>
                  <h3 className="font-display font-bold text-base mt-1">{dp.name}</h3>
                  <p className={`text-xs mt-1 ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>
                    {dp.goal}
                  </p>
                </button>
              );
            })}

            {activeDiet && (
              <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
                <p className="text-xs font-bold text-[#151A19]">Assign Diet Plan to Member</p>
                <select
                  value={assignMemberId}
                  onChange={(e) => setAssignMemberId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 bg-white"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.memberCode} — {m.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => updateMemberPlan(assignMemberId, undefined, activeDiet.id, undefined)}
                  className="w-full py-2 rounded-lg bg-[#151A19] hover:bg-zinc-800 text-white text-xs font-semibold"
                >
                  Assign Selected Nutrition Plan
                </button>
              </div>
            )}
          </div>

          {activeDiet && (
            <div className="lg:col-span-8 space-y-5">
              {/* Macro Summary Strip */}
              <div className="bg-[#151A19] text-white rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-xl">{activeDiet.name}</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">{activeDiet.goal}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#FF6347] tabular-nums">
                    <Droplets className="w-3.5 h-3.5" />
                    Hydration: {activeDiet.hydrationLiters}L / day
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-white/10">
                  <div>
                    <p className="text-[11px] text-zinc-400">Daily Target</p>
                    <p className="font-mono font-bold text-lg text-[#FF6347] tabular-nums">
                      {activeDiet.dailyCalories} kcal
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-zinc-400">Protein</p>
                    <p className="font-mono font-bold text-lg tabular-nums">
                      {activeDiet.proteinTarget}g
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-zinc-400">Carbohydrates</p>
                    <p className="font-mono font-bold text-lg tabular-nums">
                      {activeDiet.carbsTarget}g
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-zinc-400">Healthy Fats</p>
                    <p className="font-mono font-bold text-lg tabular-nums">
                      {activeDiet.fatsTarget}g
                    </p>
                  </div>
                </div>
              </div>

              {/* Trainer Notes */}
              <div className="bg-white border border-zinc-200 rounded-xl p-5">
                <p className="text-xs font-bold text-[#151A19] mb-1">Coach Nutrition Directives</p>
                <p className="text-sm text-zinc-600 leading-relaxed">{activeDiet.trainerNotes}</p>
              </div>

              {/* Daily Meal Timeline */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeDiet.meals.map((meal) => (
                  <div
                    key={meal.slot}
                    className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-zinc-100">
                      <div>
                        <h4 className="font-display font-bold text-base text-[#151A19]">
                          {meal.slot}
                        </h4>
                        <p className="text-xs text-zinc-500 font-mono">{meal.timeWindow}</p>
                      </div>
                      <div className="text-right font-mono text-xs tabular-nums">
                        <p className="font-bold text-[#151A19]">{meal.calories} kcal</p>
                        <p className="text-[11px] text-zinc-500">
                          P {meal.proteinGrams}g · C {meal.carbsGrams}g · F {meal.fatsGrams}g
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-1.5 text-xs text-zinc-700">
                      {meal.items.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          • {item}
                        </li>
                      ))}
                    </ul>

                    <p className="text-[11px] text-emerald-800 bg-emerald-50 p-2.5 rounded-lg leading-relaxed">
                      <strong>Tip:</strong> {meal.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Workout Modal */}
      <Modal
        open={createWorkoutOpen}
        onClose={() => setCreateWorkoutOpen(false)}
        title="Create Demo Workout Plan"
        size="md"
      >
        <form onSubmit={handleCreateWorkout} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Plan Name *</label>
            <input
              required
              value={wpName}
              onChange={(e) => setWpName(e.target.value)}
              placeholder="e.g. Push / Pull / Legs Power"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Training Goal</label>
            <input
              required
              value={wpGoal}
              onChange={(e) => setWpGoal(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Level</label>
              <select
                value={wpLevel}
                onChange={(e) => setWpLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 bg-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Duration (Weeks)</label>
              <input
                type="number"
                min={2}
                max={24}
                value={wpWeeks}
                onChange={(e) => setWpWeeks(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateWorkoutOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 rounded-lg hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#FF6347] hover:bg-[#E55036] text-white rounded-lg"
            >
              Create Plan
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Diet Modal */}
      <Modal
        open={createDietOpen}
        onClose={() => setCreateDietOpen(false)}
        title="Create Demo Diet Plan"
        size="md"
      >
        <form onSubmit={handleCreateDiet} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Diet Plan Name *</label>
            <input
              required
              value={dpName}
              onChange={(e) => setDpName(e.target.value)}
              placeholder="e.g. High-Protein Vegetarian Cut"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Nutrition Goal</label>
            <input
              required
              value={dpGoal}
              onChange={(e) => setDpGoal(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Daily Calories</label>
              <input
                type="number"
                min={1200}
                max={4500}
                value={dpCalories}
                onChange={(e) => setDpCalories(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Protein (g)</label>
              <input
                type="number"
                min={60}
                max={300}
                value={dpProtein}
                onChange={(e) => setDpProtein(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateDietOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 rounded-lg hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#FF6347] hover:bg-[#E55036] text-white rounded-lg"
            >
              Create Diet Plan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
