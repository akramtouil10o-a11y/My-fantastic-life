import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Gender, Race, BackgroundType } from '../types';
import { KINGDOMS_DATA, randomFirstName, randomSurname, randomCity } from '../names';
import { Shield, Sparkles, Award, User, Flame, Compass, RefreshCw } from 'lucide-react';
import { Language, TRANSLATIONS } from '../utils/translations';

interface CharacterCreatorProps {
  onBirth: (data: {
    firstName: string;
    lastName: string;
    gender: Gender;
    race: Race;
    kingdom: string;
    city: string;
    background: BackgroundType;
  }) => void;
  language: Language;
}

const RACE_INFOS: Record<Race, { icon: any }> = {
  Human: { icon: User },
  Elf: { icon: Sparkles },
  Dwarf: { icon: Shield },
  'Half-Orc': { icon: Flame },
  Halfling: { icon: Compass },
  Tiefling: { icon: Award },
};

export default function CharacterCreator({ onBirth, language }: CharacterCreatorProps) {
  const [gender, setGender] = useState<Gender>('male');
  const [race, setRace] = useState<Race>('Human');
  const [kingdom, setKingdom] = useState<string>('Kingdom of Eldoria');
  const [background, setBackground] = useState<BackgroundType>('Peasant');
  
  // Custom name state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  
  const t = (key: string) => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS['en']?.[key] || key;
  };

  // Run name randomization on load/toggle
  React.useEffect(() => {
    setFirstName(randomFirstName(gender, race));
    setLastName(randomSurname(race));
  }, [gender, race]);

  const randomizeNames = () => {
    setFirstName(randomFirstName(gender, race));
    setLastName(randomSurname(race));
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;
    
    onBirth({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      gender,
      race,
      kingdom,
      city: randomCity(),
      background,
    });
  };

  return (
    <div className="max-w-4xl mx-auto my-6 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-amber-50/95 border-2 border-amber-900/40 rounded-2xl shadow-2xl overflow-hidden text-slate-800"
      >
        {/* Banner */}
        <div className="bg-amber-950 text-amber-100 py-6 px-8 border-b-4 border-amber-500 text-center relative">
          <h1 className="font-serif text-3xl md:text-4xl tracking-wide font-bold uppercase">
            {t('new_life_title')}
          </h1>
          <p className="font-serif text-xs md:text-sm text-amber-300/80 tracking-wider mt-1">
            {t('new_life_subtitle')}
          </p>
        </div>

        <form onSubmit={handleFinish} className="p-6 md:p-8 space-y-8">
          {/* 1. Names Section */}
          <div className="space-y-4">
            <h2 className="text-lg font-serif font-bold text-amber-950 border-b border-amber-900/20 pb-1 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-700"></span> {t('identity')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  {t('first_name')}
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-white/80 border border-amber-900/30 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-600 font-serif"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  {t('surname')}
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-white/80 border border-amber-900/30 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-600 font-serif"
                />
              </div>
              <button
                type="button"
                onClick={randomizeNames}
                className="flex items-center justify-center gap-2 bg-amber-900 hover:bg-amber-800 text-amber-100 rounded-lg py-3 font-serif transition-all cursor-pointer"
              >
                <RefreshCw size={16} /> {t('randomize_name')}
              </button>
            </div>
          </div>

          {/* 2. Gender and Family Lineage */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Gender */}
            <div className="space-y-4">
              <h2 className="text-lg font-serif font-bold text-amber-950 border-b border-amber-900/20 pb-1 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-700"></span> {t('gender')}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {(['male', 'female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-3 rounded-xl border font-serif text-sm font-semibold capitalize transition-all cursor-pointer ${
                      gender === g 
                        ? 'bg-amber-900 text-amber-100 border-amber-950 shadow-md scale-[1.02]' 
                        : 'bg-white hover:bg-amber-100/50 text-amber-950 border-amber-900/20'
                    }`}
                  >
                    {t(g)}
                  </button>
                ))}
              </div>
            </div>

            {/* Lineage */}
            <div className="space-y-4">
              <h2 className="text-lg font-serif font-bold text-amber-950 border-b border-amber-900/20 pb-1 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-700"></span> {t('family_lineage')}
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {(['Peasant', 'Merchant', 'Noble'] as BackgroundType[]).map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setBackground(bg)}
                    className={`py-3 px-1 rounded-xl border font-serif text-xs font-semibold transition-all cursor-pointer ${
                      background === bg 
                        ? 'bg-amber-900 text-amber-100 border-amber-950 shadow-md scale-[1.02]' 
                        : 'bg-white hover:bg-amber-100/50 text-amber-950 border-amber-900/20'
                    }`}
                  >
                    <div className="font-bold">{t(bg.toLowerCase())}</div>
                    <div className="text-[9px] opacity-85 mt-1">
                      {t(bg.toLowerCase() + '_desc')}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Race Selector */}
          <div className="space-y-4">
            <h2 className="text-lg font-serif font-bold text-amber-950 border-b border-amber-900/20 pb-1 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-700"></span> {t('choose_race')}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {(Object.keys(RACE_INFOS) as Race[]).map((r) => {
                const Icon = RACE_INFOS[r].icon;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRace(r)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                      race === r 
                        ? 'bg-amber-900 text-amber-100 border-amber-950 shadow-md scale-[1.03]' 
                        : 'bg-white hover:bg-amber-100/50 text-amber-950 border-amber-900/20'
                    }`}
                  >
                    <Icon size={18} className={race === r ? 'text-amber-300' : 'text-amber-800'} />
                    <span className="text-xs font-serif font-bold">
                      {t(r.toLowerCase().replace('-', ''))}
                    </span>
                  </button>
                );
              })}
            </div>
            
            {/* Race Info card */}
            <motion.div 
              key={race}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-amber-100/60 border border-amber-900/10 rounded-xl p-4 flex gap-3 items-start"
            >
              <div className="bg-amber-900 text-amber-100 p-2 rounded-lg">
                {React.createElement(RACE_INFOS[race].icon, { size: 18 })}
              </div>
              <div>
                <p className="text-xs text-slate-700 font-serif leading-relaxed italic">
                  "{t(race.toLowerCase().replace('-', '') + '_desc')}"
                </p>
                <p className="text-xs font-semibold text-amber-800 font-serif mt-1">
                  {t('trait')}: {t(race.toLowerCase().replace('-', '') + '_perk')}
                </p>
              </div>
            </motion.div>
          </div>

          {/* 4. Homeland Selector */}
          <div className="space-y-4">
            <h2 className="text-lg font-serif font-bold text-amber-950 border-b border-amber-900/20 pb-1 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-700"></span> {t('homeland')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {Object.keys(KINGDOMS_DATA).map((kName) => {
                const kInfo = (KINGDOMS_DATA as any)[kName];
                const active = kingdom === kName;
                return (
                  <button
                    key={kName}
                    type="button"
                    onClick={() => setKingdom(kName)}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      active 
                        ? 'bg-amber-900 text-amber-100 border-amber-950 shadow-md scale-[1.01]' 
                        : 'bg-white hover:bg-amber-100/50 text-amber-950 border-amber-900/20'
                    }`}
                  >
                    <h3 className="font-serif font-bold text-sm tracking-wide">{kInfo.name}</h3>
                    <div className={`text-[10px] mt-1 line-clamp-2 leading-normal ${active ? 'text-amber-200' : 'text-slate-600'}`}>
                      {kInfo.description}
                    </div>
                    <div className="text-[9px] mt-2 font-semibold font-serif">
                      <span className={active ? 'text-amber-300' : 'text-amber-900'}>{t('capital')}:</span> {kInfo.capital} 
                      <span className="mx-1">|</span> 
                      <span className={active ? 'text-amber-300' : 'text-amber-900'}>{t('specialty')}:</span> {kInfo.specialty}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 flex justify-end">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="bg-amber-900 hover:bg-amber-800 text-amber-100 px-8 py-3 rounded-xl font-serif font-bold text-lg tracking-wide shadow-lg border border-amber-950 cursor-pointer flex items-center gap-2"
            >
              {t('take_breath')}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
