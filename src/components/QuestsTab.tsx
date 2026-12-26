import React, { useState } from "react";
import { initialQuests } from "../data";
import { Quest } from "../types";

interface QuestsTabProps {
  xp: number;
  onAddXp: (amount: number) => void;
  onNavigate?: (tabId: string) => void;
}

export default function QuestsTab({ xp, onAddXp, onNavigate }: QuestsTabProps) {
  const [quests, setQuests] = useState<Quest[]>(initialQuests);
  const [completedDailies, setCompletedDailies] = useState<string[]>([]);
  const [claimedQuestIds, setClaimedQuestIds] = useState<string[]>([]);

  const dailies = [
    { id: "d-1", text: "Read 1 summary paper", xp: 100 },
    { id: "d-2", text: "Cite 2 external resources", xp: 150 },
    { id: "d-3", text: "Ask Ollie 1 research query", xp: 250 },
  ];

  const toggleDaily = (id: string, amount: number) => {
    if (completedDailies.includes(id)) return; // Already claimed/completed
    setCompletedDailies((prev) => [...prev, id]);
    onAddXp(amount);
  };

  const claimQuest = (id: string, amount: number) => {
    if (claimedQuestIds.includes(id)) return;
    setClaimedQuestIds((prev) => [...prev, id]);
    onAddXp(amount);
  };

  const completedAllDailies = completedDailies.length === dailies.length;

  return (
    <div className="space-y-10">
      {/* Rewards & Skins Banner Callout */}
      {onNavigate && (
        <div className="bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 border-4 border-charcoal rounded-2xl p-5 shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white border-3 border-charcoal rounded-full flex items-center justify-center text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] shrink-0">
              <span className="material-symbols-outlined text-2xl font-bold">card_giftcard</span>
            </div>
            <div>
              <h3 className="font-display font-black text-lg uppercase text-charcoal leading-tight">
                Collection Preview & Ollie Skins
              </h3>
              <p className="font-sans text-xs text-amber-950 font-bold">
                View unlocked badges, equip animated skins, and claim +1,200 XP rewards!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("rewards")}
            className="px-5 py-2.5 bg-primary-blue hover:bg-blue-600 text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 whitespace-nowrap cursor-pointer"
          >
            Open Rewards Lab →
          </button>
        </div>
      )}

      {/* Daily Challenges Section */}
      <section className="bg-white border-4 border-charcoal rounded-2xl p-6 neo-shadow-lg">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b-2 border-slate-100 pb-4">
          <div>
            <h3 className="font-display text-2xl font-black text-charcoal uppercase flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary-yellow text-3xl">local_fire_department</span>
              Daily Challenges
            </h3>
            <p className="font-body text-xs text-gray-500 mt-1">
              Fulfill your daily quota to trigger bonus level rewards.
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-yellow-100 text-secondary-yellow border-2 border-charcoal px-4 py-1 rounded-full text-xs font-bold font-display uppercase tracking-wider">
            Streak: 12 Days Fire
          </div>
        </div>

        <div className="space-y-4">
          {dailies.map((d) => {
            const isCompleted = completedDailies.includes(d.id);
            return (
              <div
                key={d.id}
                onClick={() => toggleDaily(d.id, d.xp)}
                className={`p-4 border-2 border-charcoal rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                  isCompleted
                    ? "bg-slate-50 opacity-60"
                    : "bg-white hover:bg-slate-50 hover:-translate-y-0.5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded border-2 border-charcoal flex items-center justify-center ${
                      isCompleted ? "bg-primary-blue text-white" : "bg-white"
                    }`}
                  >
                    {isCompleted && (
                      <span className="material-symbols-outlined text-xs font-bold">check</span>
                    )}
                  </div>
                  <span className={`font-display text-md font-bold ${isCompleted ? "line-through text-gray-400" : ""}`}>
                    {d.text}
                  </span>
                </div>
                <div className="font-display font-black text-sm text-primary-blue">
                  +{d.xp} XP
                </div>
              </div>
            );
          })}
        </div>

        {/* Locked reward */}
        <div className="mt-8 pt-6 border-t-2 border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-slate-100 border-2 border-charcoal rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <span className="material-symbols-outlined text-charcoal text-2xl">lock</span>
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-charcoal">Daily Reward Capsule</h4>
              <p className="text-xs text-gray-400">Complete all daily challenges to unlock</p>
            </div>
          </div>
          <button
            disabled={!completedAllDailies}
            onClick={() => {
              onAddXp(500);
              alert("Uncapped Daily Reward claimed: +500 XP and Legendary Ollie avatar skin unlocked!");
            }}
            className={`px-6 py-2.5 border-2 border-charcoal rounded-xl font-display text-xs font-bold uppercase transition-all ${
              completedAllDailies
                ? "bg-secondary-yellow text-charcoal neo-shadow-sm active:translate-y-1 hover:bg-yellow-400"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            Claim 500 XP Reward
          </button>
        </div>
      </section>

      {/* Active Quests Section */}
      <section className="space-y-6">
        <h3 className="font-display text-2xl font-black text-charcoal uppercase">
          Active Objectives
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {quests.map((q) => {
            const isClaimed = claimedQuestIds.includes(q.id);
            return (
              <div
                key={q.id}
                className="bg-white border-4 border-charcoal rounded-2xl overflow-hidden neo-shadow-lg flex flex-col justify-between"
              >
                <div className="p-6 border-b-2 border-slate-100 flex-grow">
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`px-3 py-1 border-2 border-charcoal font-display text-[10px] font-bold uppercase tracking-wider ${
                        q.category === "URGENT"
                          ? "bg-red-100 text-tertiary-red"
                          : q.category === "DAILY"
                          ? "bg-yellow-100 text-secondary-yellow"
                          : "bg-blue-100 text-primary-blue"
                      }`}
                    >
                      {q.category}
                    </span>
                    {q.deadline && (
                      <span className="font-mono text-[10px] text-gray-400 uppercase tracking-widest flex items-center gap-1.5 font-bold">
                        <span className="material-symbols-outlined text-[12px] font-bold">alarm</span>
                        {q.deadline}
                      </span>
                    )}
                  </div>

                  <h4 className="font-display text-xl font-black mb-2 text-charcoal">{q.title}</h4>
                  <p className="font-sans text-sm text-gray-500 mb-6 leading-relaxed">
                    {q.description}
                  </p>

                  {/* Difficulty stars rating */}
                  <div className="flex items-center gap-1">
                    <span className="font-display text-[11px] font-bold uppercase tracking-wider text-gray-400 mr-2">
                      Difficulty:
                    </span>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`material-symbols-outlined text-lg ${
                          idx < q.difficulty ? "text-yellow-400 font-bold" : "text-gray-200"
                        }`}
                      >
                        star
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 p-4 border-t-2 border-charcoal flex justify-between items-center">
                  <div className="font-display font-black text-primary-blue text-md">
                    +{q.rewardXp} XP
                  </div>
                  <button
                    disabled={isClaimed}
                    onClick={() => claimQuest(q.id, q.rewardXp)}
                    className={`px-5 py-2 border-2 border-charcoal rounded-xl font-display text-xs font-bold uppercase transition-all ${
                      isClaimed
                        ? "bg-slate-100 text-gray-400 cursor-not-allowed"
                        : "bg-primary-blue text-white neo-shadow-sm hover:bg-blue-600 active:translate-y-1"
                    }`}
                  >
                    {isClaimed ? "Claimed" : "Complete & Claim"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
