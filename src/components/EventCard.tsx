import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameEvent, Character, EventChoice } from '../types';
import { Sparkles, Coins, Heart, Brain, Dumbbell, ShieldAlert, Scroll } from 'lucide-react';
import { Language, TRANSLATIONS } from '../utils/translations';

interface EventCardProps {
  event: GameEvent;
  character: Character;
  worldYear: number;
  onChoiceMade: (choice: EventChoice, result: {
    outcome: string;
    statChanges: any;
  }) => void;
  language?: Language;
}

export default function EventCard({ event, character, worldYear, onChoiceMade, language = 'en' }: EventCardProps) {
  const [selectedChoice, setSelectedChoice] = useState<EventChoice | null>(null);
  const [outcomeResult, setOutcomeResult] = useState<{
    outcome: string;
    statChanges: any;
  } | null>(null);

  const t = (key: string) => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS['en']?.[key] || key;
  };

  const handleChoiceClick = (choice: EventChoice) => {
    const result = choice.effect(character, { year: worldYear });
    setSelectedChoice(choice);
    setOutcomeResult(result);
  };

  const handleProceed = () => {
    if (selectedChoice && outcomeResult) {
      onChoiceMade(selectedChoice, outcomeResult);
      // Reset local state for the next event in queue
      setSelectedChoice(null);
      setOutcomeResult(null);
    }
  };

  // Render icons for specific stat changes
  const renderStatChanges = (changes: any) => {
    if (!changes) return null;
    return (
      <div className="flex flex-wrap gap-2.5 mt-3 justify-center">
        {Object.entries(changes).map(([stat, val]) => {
          const value = val as number;
          if (value === 0) return null;
          const isPos = value > 0;
          const colorClass = isPos ? 'text-emerald-700 bg-emerald-100/60' : 'text-rose-700 bg-rose-100/60';
          const sign = isPos ? '+' : '';

          let icon = null;
          if (stat === 'health') icon = <Heart size={12} />;
          else if (stat === 'intelligence') icon = <Brain size={12} />;
          else if (stat === 'strength') icon = <Dumbbell size={12} />;
          else if (stat === 'mana') icon = <Sparkles size={12} />;
          else if (stat === 'money') icon = <Coins size={12} />;
          else icon = <ShieldAlert size={12} />;

          return (
            <span key={stat} className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border border-current flex items-center gap-1 ${colorClass}`}>
              {icon}
              <span className="capitalize">{t(stat) || stat}</span>: {sign}{value}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <AnimatePresence mode="wait">
        {!selectedChoice ? (
          <motion.div
            key="event-prompt"
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -15 }}
            className="w-full max-w-xl bg-amber-50 border-4 border-amber-900 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-amber-900 text-amber-100 py-3 px-6 flex items-center gap-2 border-b-2 border-amber-950">
              <Scroll size={18} className="text-amber-300" />
              <span className="font-serif text-sm uppercase tracking-widest font-bold">{t('life_event')}</span>
            </div>

            {/* Event Body */}
            <div className="p-6 md:p-8 space-y-6">
              <p className="font-serif text-slate-800 text-base md:text-lg text-center leading-relaxed italic">
                "{event.text}"
              </p>

              {/* Action Buttons */}
              <div className="space-y-3">
                {event.choices.map((choice, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleChoiceClick(choice)}
                    className="w-full text-left bg-white hover:bg-amber-100/50 border border-amber-900/35 hover:border-amber-900/70 p-4 rounded-xl transition-all font-serif text-sm font-semibold text-amber-950 cursor-pointer flex items-center justify-between group"
                  >
                    <span>{choice.label}</span>
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-amber-700 font-bold ml-2">➔</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="event-outcome"
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -15 }}
            className="w-full max-w-xl bg-amber-50 border-4 border-amber-950 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Outcome Header */}
            <div className="bg-amber-950 text-amber-200 py-3 px-6 flex items-center gap-2 border-b-2 border-amber-950">
              <Sparkles size={18} className="text-amber-400" />
              <span className="font-serif text-sm uppercase tracking-widest font-bold">{t('consequence')}</span>
            </div>

            {/* Outcome Body */}
            <div className="p-6 md:p-8 space-y-6 text-center">
              <div className="inline-block bg-amber-100 text-amber-900 px-4 py-1 rounded-full text-xs font-serif font-bold uppercase tracking-wider">
                {selectedChoice.label}
              </div>

              <p className="font-serif text-slate-800 text-base md:text-lg leading-relaxed italic">
                "{outcomeResult?.outcome}"
              </p>

              {/* Stat changes rendering */}
              {outcomeResult?.statChanges && (
                <div className="pt-2">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">{t('attributes_affected')}:</span>
                  {renderStatChanges(outcomeResult.statChanges)}
                </div>
              )}

              {/* Continue Button */}
              <div className="pt-4">
                <button
                  onClick={handleProceed}
                  className="bg-amber-900 hover:bg-amber-800 text-amber-100 px-6 py-2.5 rounded-lg font-serif font-bold text-sm tracking-wide shadow-md border border-amber-950 cursor-pointer"
                >
                  {t('continue_path')}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
