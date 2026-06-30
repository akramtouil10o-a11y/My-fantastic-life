import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameState, Character, Relationship, GameEvent, EventChoice } from '../types';
import { 
  advanceWorldYear, 
  interactWithRelation, 
  searchForLove, 
  proposeMarriage, 
  tryForBaby, 
  studyCourse, 
  saveGame,
  deleteSavedGame
} from '../world';
import { getEligibleCareers, startCareer, quitCareer, getSalary } from '../careers';
import { 
  getJobApplySuccessChance, 
  getStudySuccessChance, 
  getRomanceSuccessChance, 
  getMarriageSuccessChance, 
  getBabySuccessChance, 
  getAskMoneySuccessChance 
} from '../utils/percentages';
import { generateYearEvents } from '../events';
import StatBar from './StatBar';
import EventCard from './EventCard';
import { 
  Heart, Sparkles, Coins, Briefcase, GraduationCap, Users, 
  LogOut, Save, Plus, Wand2, BookOpen, UserPlus, ShieldAlert,
  Calendar, Scroll, Award, RefreshCw, Smile, Zap, Book, MessageCircle, Gift, Info
} from 'lucide-react';

import { Language, TRANSLATIONS } from '../utils/translations';

interface MainDashboardProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  onRestart: () => void;
  language?: Language;
}

export default function MainDashboard({ gameState, setGameState, onRestart, language = 'en' }: MainDashboardProps) {
  const [activeTab, setActiveTab] = useState<'feed' | 'careers' | 'relationships' | 'study' | 'options'>('feed');
  const [activeEvent, setActiveEvent] = useState<GameEvent | null>(null);
  const [eventQueue, setEventQueue] = useState<GameEvent[]>([]);
  const [yearLogs, setYearLogs] = useState<string[]>([]);
  const [showYearLogs, setShowYearLogs] = useState(false);
  
  const t = (key: string) => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS['en']?.[key] || key;
  };
  
  // Relationship interaction target modal
  const [selectedRelationId, setSelectedRelationId] = useState<string | null>(null);
  const [relationMessage, setRelationMessage] = useState<string | null>(null);

  // Love states
  const [loveSearchMessage, setLoveSearchMessage] = useState<string | null>(null);

  // Action feedback states
  const [jobMessage, setJobMessage] = useState<string | null>(null);
  const [studyMessage, setStudyMessage] = useState<string | null>(null);

  const player = gameState.characters[gameState.playerCharacterId];
  const age = player ? gameState.worldYear - player.birthYear : 0;

  if (!player) {
    return <div className="p-8 text-center text-amber-950 font-serif">Critical Error: Player state not found.</div>;
  }

  // Handle advancing year
  const handleAdvanceYear = () => {
    // 1. Advance the world clock, tick salaries and other characters
    const res = advanceWorldYear({ ...gameState });
    
    // Save year logs for immediate visual feedback
    setYearLogs(res.logs);
    setShowYearLogs(true);

    if (res.playerDied) {
      setGameState(prev => {
        const updated = {
          ...prev,
          worldYear: prev.worldYear + 1,
        };
        saveGame(updated);
        return updated;
      });
      return;
    }

    // 2. Queue up random events
    const numEvents = age < 5 ? Math.floor(Math.random() * 2) + 1 : Math.floor(Math.random() * 3) + 2; // 1-2 events for kids, 2-4 for adults
    const queued = generateYearEvents(gameState.characters[gameState.playerCharacterId], numEvents, language);
    
    setEventQueue(queued);
    if (queued.length > 0) {
      setActiveEvent(queued[0]);
    }

    // Update global state
    setGameState(prev => {
      const updated = {
        ...prev,
        worldYear: prev.worldYear + 1,
      };
      saveGame(updated);
      return updated;
    });
  };

  // Callback when a player chooses an event option
  const handleEventChoiceMade = (choice: EventChoice, result: { outcome: string; statChanges: any }) => {
    // Apply changes to player character
    setGameState(prev => {
      const copy = JSON.parse(JSON.stringify(prev)) as GameState;
      const p = copy.characters[copy.playerCharacterId];
      
      // Apply stat updates
      if (result.statChanges) {
        if (result.statChanges.health !== undefined) p.health = Math.max(0, Math.min(100, p.health + result.statChanges.health));
        if (result.statChanges.happiness !== undefined) p.happiness = Math.max(0, Math.min(100, p.happiness + result.statChanges.happiness));
        if (result.statChanges.intelligence !== undefined) p.intelligence = Math.max(0, Math.min(100, p.intelligence + result.statChanges.intelligence));
        if (result.statChanges.strength !== undefined) p.strength = Math.max(0, Math.min(100, p.strength + result.statChanges.strength));
        if (result.statChanges.charisma !== undefined) p.charisma = Math.max(0, Math.min(100, p.charisma + result.statChanges.charisma));
        if (result.statChanges.mana !== undefined) p.mana = Math.max(0, Math.min(100, p.mana + result.statChanges.mana));
        if (result.statChanges.money !== undefined) p.money = Math.max(0, p.money + result.statChanges.money);
        if (result.statChanges.reputation !== undefined) p.reputation = Math.max(0, Math.min(100, p.reputation + result.statChanges.reputation));
        if (result.statChanges.fame !== undefined) p.fame = Math.max(0, Math.min(100, p.fame + result.statChanges.fame));
      }

      // Add to logs
      p.eventLog.push(`Age ${age}: ${result.outcome}`);

      // Track triggered event ID to prevent repetition
      if (activeEvent) {
        if (!p.triggeredEventIds) p.triggeredEventIds = [];
        if (!p.triggeredEventIds.includes(activeEvent.id)) {
          p.triggeredEventIds.push(activeEvent.id);
        }
      }
      
      // Save game
      saveGame(copy);
      return copy;
    });

    // Handle event queue advancement
    const nextQueue = eventQueue.slice(1);
    setEventQueue(nextQueue);
    if (nextQueue.length > 0) {
      setActiveEvent(nextQueue[0]);
    } else {
      setActiveEvent(null);
    }
  };

  // Start a new career
  const handleStartJob = (jobName: string) => {
    const chance = getJobApplySuccessChance(player, jobName, age);
    const success = Math.random() * 100 < chance;

    if (success) {
      setGameState(prev => {
        const copy = JSON.parse(JSON.stringify(prev)) as GameState;
        const p = copy.characters[copy.playerCharacterId];
        startCareer(p, jobName, copy.worldYear);
        p.eventLog.push(`Successfully hired as a ${p.occupation} at ${p.organization} (Success Chance: ${chance}%).`);
        saveGame(copy);
        return copy;
      });
      setJobMessage(`🎉 Hired! Your application for "${jobName}" was accepted. (Success Chance: ${chance}%)`);
    } else {
      setGameState(prev => {
        const copy = JSON.parse(JSON.stringify(prev)) as GameState;
        const p = copy.characters[copy.playerCharacterId];
        p.happiness = Math.max(0, p.happiness - 10);
        p.eventLog.push(`Applied to be a ${jobName} but was rejected by the recruiters (Success Chance: ${chance}%).`);
        saveGame(copy);
        return copy;
      });
      setJobMessage(`❌ Rejected! The recruiters for "${jobName}" turned you down. Your happiness fell. (Success Chance: ${chance}%)`);
    }
  };

  // Quit current career
  const handleQuitJob = () => {
    setGameState(prev => {
      const copy = JSON.parse(JSON.stringify(prev)) as GameState;
      const p = copy.characters[copy.playerCharacterId];
      quitCareer(p, copy.worldYear);
      p.eventLog.push(`Resigned from job. Now unemployed.`);
      saveGame(copy);
      return copy;
    });
  };

  // Interaction with relationship characters
  const handleRelationInteract = (relationId: string, action: 'talk' | 'spend_time' | 'give_gift' | 'ask_money') => {
    const copy = JSON.parse(JSON.stringify(gameState)) as GameState;
    const p = copy.characters[copy.playerCharacterId];
    
    const res = interactWithRelation(p, relationId, copy, action);
    setRelationMessage(res.outcome);

    if (res.success) {
      setGameState(copy);
      saveGame(copy);
    }
  };

  // Seek romance
  const handleSeekRomance = () => {
    const copy = JSON.parse(JSON.stringify(gameState)) as GameState;
    const res = searchForLove(copy);
    setLoveSearchMessage(res.outcome);
    setGameState(copy);
    saveGame(copy);
  };

  // Propose Marriage
  const handlePropose = (partnerId: string) => {
    const copy = JSON.parse(JSON.stringify(gameState)) as GameState;
    const p = copy.characters[copy.playerCharacterId];
    const res = proposeMarriage(p, partnerId, copy);
    setRelationMessage(res.outcome);
    setGameState(copy);
    saveGame(copy);
  };

  // Baby attempt
  const handleTryBaby = () => {
    const copy = JSON.parse(JSON.stringify(gameState)) as GameState;
    const res = tryForBaby(copy);
    setLoveSearchMessage(res.outcome);
    setGameState(copy);
    saveGame(copy);
  };

  // Study
  const handleStudy = (type: 'basic' | 'academy' | 'magic') => {
    const copy = JSON.parse(JSON.stringify(gameState)) as GameState;
    const p = copy.characters[copy.playerCharacterId];
    const res = studyCourse(p, copy, type);
    setStudyMessage(res.outcome);
    setGameState(copy);
    saveGame(copy);
  };

  // Manual save
  const handleManualSave = () => {
    saveGame(gameState);
    alert('Progress saved to parchment!');
  };

  // Delete saved world
  const handleWipeWorld = () => {
    if (confirm('Are you absolutely sure you wish to wipe this world state and characters? All history will be lost!')) {
      deleteSavedGame();
      onRestart();
    }
  };

  return (
    <div className="max-w-6xl mx-auto my-6 px-4">
      {/* Event overlays */}
      {activeEvent && (
        <EventCard 
          event={activeEvent}
          character={player}
          worldYear={gameState.worldYear}
          onChoiceMade={handleEventChoiceMade}
          language={language}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Character Sheet */}
        <div className="lg:col-span-4 bg-amber-50 border-2 border-amber-900/40 rounded-2xl shadow-xl overflow-hidden text-slate-800">
          <div className="bg-amber-950 text-amber-100 py-4 px-6 border-b-2 border-amber-500 text-center relative">
            <span className="absolute top-2 right-2 font-serif text-[9px] bg-amber-900/80 px-2 py-0.5 rounded-full text-amber-300">
              {language === 'ja' ? `${gameState.worldYear}年` : language === 'ar' ? `سنة ${gameState.worldYear}` : language === 'fr' ? `Année ${gameState.worldYear}` : language === 'es' ? `Año ${gameState.worldYear}` : `Year ${gameState.worldYear}`}
            </span>
            <h2 className="font-serif text-xl tracking-wide font-bold uppercase truncate">
              {player.firstName} {player.lastName}
            </h2>
            <p className="font-serif text-xs text-amber-300/80 tracking-wider">
              {player.title} ({t(player.race.toLowerCase().replace('-', ''))}) • {t('age')} {age}
            </p>
          </div>

          <div className="p-5 space-y-6">
            
            {/* Quick badges / grid info */}
            <div className="grid grid-cols-2 gap-2 text-center text-xs font-serif">
              <div className="bg-amber-100/50 border border-amber-900/10 p-2 rounded-xl">
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider font-semibold">{t('occupation')}</span>
                <span className="font-bold text-amber-950 truncate block mt-0.5" title={player.occupation}>
                  {player.occupation}
                </span>
              </div>
              <div className="bg-amber-100/50 border border-amber-900/10 p-2 rounded-xl">
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider font-semibold">{t('gold')}</span>
                <span className="font-bold text-amber-950 flex items-center justify-center gap-1 mt-0.5">
                  <Coins size={12} className="text-amber-600" /> {player.money}g
                </span>
              </div>
              <div className="bg-amber-100/50 border border-amber-900/10 p-2 rounded-xl col-span-2">
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider font-semibold">{t('education')}</span>
                <span className="font-bold text-amber-950 block mt-0.5">
                  {player.education}
                </span>
              </div>
            </div>

            {/* Core Stats Progress bars */}
            <div className="space-y-4 pt-2 border-t border-amber-900/10">
              <h3 className="font-serif font-bold text-sm text-amber-950 tracking-wider uppercase flex items-center gap-1.5">
                <Smile size={14} className="text-amber-800" /> {t('core_attributes')}
              </h3>
              
              <StatBar 
                label={t('health')} 
                value={player.health} 
                icon={<Heart size={12} className="text-rose-600" />} 
                colorClass="bg-rose-600" 
                bgColorClass="bg-rose-100" 
              />
              <StatBar 
                label={t('happiness')} 
                value={player.happiness} 
                icon={<Smile size={12} className="text-amber-500" />} 
                colorClass="bg-amber-500" 
                bgColorClass="bg-amber-100" 
              />
              <StatBar 
                label={t('intelligence')} 
                value={player.intelligence} 
                icon={<BookOpen size={12} className="text-sky-600" />} 
                colorClass="bg-sky-600" 
                bgColorClass="bg-sky-100" 
              />
              <StatBar 
                label={t('strength')} 
                value={player.strength} 
                icon={<Zap size={12} className="text-orange-500" />} 
                colorClass="bg-orange-500" 
                bgColorClass="bg-orange-100" 
              />
              <StatBar 
                label={t('charisma')} 
                value={player.charisma} 
                icon={<Users size={12} className="text-indigo-500" />} 
                colorClass="bg-indigo-500" 
                bgColorClass="bg-indigo-100" 
              />
              <StatBar 
                label={t('mana')} 
                value={player.mana} 
                icon={<Sparkles size={12} className="text-fuchsia-500" />} 
                colorClass="bg-fuchsia-500" 
                bgColorClass="bg-fuchsia-100" 
              />
            </div>

            {/* Extra status meters */}
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-amber-900/10 text-xs font-serif text-slate-700">
              <div>
                <span className="font-semibold block text-[10px] text-slate-400 uppercase">{t('reputation')}</span>
                <span className="font-bold text-slate-800">{player.reputation} / 100</span>
              </div>
              <div>
                <span className="font-semibold block text-[10px] text-slate-400 uppercase">{t('fame')}</span>
                <span className="font-bold text-slate-800">{player.fame} / 100</span>
              </div>
            </div>

            {/* Advance Button */}
            <div className="pt-4 border-t border-amber-900/10">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAdvanceYear}
                className="w-full bg-amber-900 hover:bg-amber-800 text-amber-100 rounded-xl py-3.5 font-serif font-bold tracking-wide border border-amber-950 shadow-lg cursor-pointer flex items-center justify-center gap-2"
              >
                <Calendar size={16} /> {t('advance_to')} {language === 'ja' ? `${gameState.worldYear + 1}年` : language === 'ar' ? `سنة ${gameState.worldYear + 1}` : language === 'fr' ? `l'Année ${gameState.worldYear + 1}` : language === 'es' ? `Año ${gameState.worldYear + 1}` : `Year ${gameState.worldYear + 1}`}
              </motion.button>
              <p className="text-[10px] text-center text-slate-400 mt-2 italic font-serif">
                {t('advance_desc')}
              </p>
            </div>

          </div>
        </div>

        {/* Right Side: Tabbed Interface */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Recent Ticked Logs Banner */}
          {showYearLogs && yearLogs.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-50 border-2 border-emerald-900/30 rounded-xl p-4 text-slate-800 relative shadow-md"
            >
              <button 
                onClick={() => setShowYearLogs(false)}
                className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 text-xs font-bold font-serif"
              >
                ✕ Close
              </button>
              <h4 className="font-serif font-bold text-xs text-emerald-950 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Info size={12} /> What Happened This Year:
              </h4>
              <ul className="list-disc pl-4 space-y-1 text-xs font-serif text-slate-700 leading-relaxed">
                {yearLogs.map((log, idx) => (
                  <li key={idx}>{log}</li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Navigation tabs */}
          <div className="bg-amber-50/90 border border-amber-950/20 p-1.5 rounded-xl flex flex-wrap gap-1 shadow-sm font-serif text-xs">
            <button
              onClick={() => setActiveTab('feed')}
              className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'feed' ? 'bg-amber-900 text-amber-100 shadow' : 'text-amber-950 hover:bg-amber-100/50'
              }`}
            >
              <Scroll size={14} /> {t('life_log_news')}
            </button>
            <button
              onClick={() => setActiveTab('careers')}
              className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'careers' ? 'bg-amber-900 text-amber-100 shadow' : 'text-amber-950 hover:bg-amber-100/50'
              }`}
            >
              <Briefcase size={14} /> {t('guild_careers')}
            </button>
            <button
              onClick={() => setActiveTab('relationships')}
              className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'relationships' ? 'bg-amber-900 text-amber-100 shadow' : 'text-amber-950 hover:bg-amber-100/50'
              }`}
            >
              <Users size={14} /> {t('family_love')}
            </button>
            <button
              onClick={() => setActiveTab('study')}
              className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'study' ? 'bg-amber-900 text-amber-100 shadow' : 'text-amber-950 hover:bg-amber-100/50'
              }`}
            >
              <GraduationCap size={14} /> {t('mage_studies')}
            </button>
            <button
              onClick={() => setActiveTab('options')}
              className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'options' ? 'bg-amber-900 text-amber-100 shadow' : 'text-amber-950 hover:bg-amber-100/50'
              }`}
            >
              <Save size={14} /> {t('world_save')}
            </button>
          </div>

          {/* Active Tab Area */}
          <div className="bg-amber-50/95 border-2 border-amber-900/35 rounded-2xl p-6 shadow-xl text-slate-800 min-h-[400px]">
            <AnimatePresence mode="wait">
              
              {/* TAB 1: LIFE LOG & NEWS */}
              {activeTab === 'feed' && (
                <motion.div
                  key="tab-feed"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  {/* World News Header */}
                  <div className="bg-amber-900/10 border border-amber-950/10 rounded-xl p-4">
                    <h3 className="font-serif font-bold text-xs text-amber-950 uppercase tracking-widest flex items-center gap-1.5 mb-3">
                      📜 High Chronicler's Gazette (World News)
                    </h3>
                    <div className="space-y-2.5">
                      {gameState.newsHistory.length === 0 ? (
                        <p className="text-xs text-slate-500 italic font-serif">The kingdoms are quiet... for now.</p>
                      ) : (
                        gameState.newsHistory.slice(-4).reverse().map((news, idx) => (
                          <div key={idx} className="flex gap-2.5 items-start text-xs font-serif text-slate-700 leading-normal border-b border-amber-900/5 pb-2 last:border-0 last:pb-0">
                            <span className="bg-amber-900 text-amber-100 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold">
                              {news.year}
                            </span>
                            <span>{news.text}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Character Personal Log */}
                  <div className="space-y-3">
                    <h3 className="font-serif font-bold text-sm text-amber-950 tracking-wider uppercase">
                      Your Memoirs
                    </h3>
                    <div className="max-h-72 overflow-y-auto space-y-2 pr-2 font-serif text-xs text-slate-700 leading-relaxed border border-amber-900/10 rounded-xl p-4 bg-white/50">
                      {player.eventLog.slice().reverse().map((log, idx) => (
                        <div key={idx} className="border-l-2 border-amber-900/25 pl-3 py-1">
                          {log}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 2: GUILD CAREERS */}
              {activeTab === 'careers' && (
                <motion.div
                  key="tab-careers"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  {jobMessage && (
                    <div className="bg-amber-100/70 border border-amber-900/20 p-3 rounded-lg text-xs text-amber-950 font-serif leading-relaxed italic text-center animate-fade-in">
                      {jobMessage}
                    </div>
                  )}

                  <div className="bg-white/70 border border-amber-900/10 rounded-xl p-4 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-400 block uppercase font-bold text-[9px]">Current Position</span>
                      <span className="text-amber-950 font-serif font-bold text-sm">{player.occupation}</span>
                      {player.organization && player.organization !== 'None' && (
                        <span className="text-slate-500 block text-[10px]">At: {player.organization}</span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 block uppercase font-bold text-[9px]">Annual Guild Wage</span>
                      <span className="text-emerald-700 font-serif font-bold text-sm">+{getSalary(player.occupation)} gold</span>
                    </div>
                  </div>

                  {player.occupation !== 'Unemployed' && (
                    <button
                      onClick={handleQuitJob}
                      className="bg-rose-900 hover:bg-rose-800 text-rose-100 px-4 py-2 rounded-lg font-serif text-xs font-semibold cursor-pointer border border-rose-950"
                    >
                      Resign from Current Post
                    </button>
                  )}

                  {age < 14 ? (
                    <div className="bg-amber-100/60 border border-amber-900/15 p-5 rounded-2xl text-center space-y-2">
                      <ShieldAlert className="mx-auto text-amber-800 animate-bounce" size={32} />
                      <h4 className="font-serif font-bold text-sm text-amber-950">Too Young for Trades</h4>
                      <p className="text-xs text-slate-600 leading-normal font-serif">
                        You are currently only {age} years old. In the fantasy realm, children under 14 are protected from labor. Focus on studying and developing your core attributes first!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <h3 className="font-serif font-bold text-sm text-amber-950 tracking-wider uppercase">
                        Jobs You Qualify For:
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {getEligibleCareers(player, age).length === 0 ? (
                          <p className="text-xs text-slate-500 italic font-serif">You do not qualify for any guild trades right now. Try upgrading your education or core attributes.</p>
                        ) : (
                          getEligibleCareers(player, age).map((cName) => {
                            const isCurrent = player.occupation === cName;
                            const applyChance = getJobApplySuccessChance(player, cName, age);
                            return (
                              <div key={cName} className="bg-white/80 border border-amber-900/10 rounded-xl p-4 flex flex-col justify-between shadow-sm">
                                <div>
                                  <div className="flex justify-between items-start">
                                    <h4 className="font-serif font-bold text-sm text-amber-950">{cName}</h4>
                                    <span className="bg-amber-100 text-amber-950 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                      {cName === 'Peasant Farmer' || cName === 'Apprentice Miner' ? 'Labor' : cName === 'Mage Apprentice' || cName === 'Alchemist Assistant' ? 'Arcane' : 'Trade'}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 mt-1 italic leading-normal">
                                    Pays a baseline salary of {getSalary(cName)} gold coins each year.
                                  </p>
                                  <div className="mt-2 text-[10px] font-bold text-slate-600 flex items-center gap-1">
                                    <span>Approval Chance:</span>
                                    <span className="text-amber-800 font-mono bg-amber-100/60 px-1.5 py-0.5 rounded text-[9px]">
                                      {applyChance}%
                                    </span>
                                  </div>
                                </div>

                                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                                  <span className="text-[10px] font-mono font-bold text-emerald-700 flex items-center gap-0.5">
                                    Wage: {getSalary(cName)}g/yr
                                  </span>
                                  {isCurrent ? (
                                    <span className="text-[10px] font-bold font-serif text-amber-800 bg-amber-100/70 px-2 py-1 rounded">
                                      Current Job
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => handleStartJob(cName)}
                                      className="bg-amber-900 hover:bg-amber-800 text-amber-100 px-3 py-1.5 rounded-lg text-xs font-serif font-semibold cursor-pointer"
                                    >
                                      Apply For Position
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* TAB 3: RELATIONSHIPS */}
              {activeTab === 'relationships' && (
                <motion.div
                  key="tab-relationships"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  {/* Seek love button */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-amber-900/10 border border-amber-950/15 p-4 rounded-xl gap-3">
                    <div>
                      <h4 className="font-serif font-bold text-sm text-amber-950">Seek a Soulmate</h4>
                      <p className="text-[10px] text-slate-500 leading-normal italic mt-0.5">
                        Spend 10 gold to attend regional bonfire festivals to socialize and find romantic interests. {age >= 16 ? `(Success Chance: ${getRomanceSuccessChance(player, age)}%)` : '(Requires Age 16+)'}
                      </p>
                    </div>
                    {player.spouseId ? (
                      <span className="bg-amber-900 text-amber-100 text-xs font-bold font-serif px-3.5 py-1.5 rounded-xl">
                        Spouse: {gameState.characters[player.spouseId]?.firstName}
                      </span>
                    ) : age < 16 ? (
                      <span className="text-[10px] font-bold font-serif text-slate-400 bg-slate-100 px-3 py-1.5 rounded-xl">
                        Too Young
                      </span>
                    ) : (
                      <button
                        onClick={handleSeekRomance}
                        className="bg-amber-900 hover:bg-amber-800 text-amber-100 px-4 py-2 rounded-xl font-serif text-xs font-semibold cursor-pointer shadow-md"
                      >
                        Seek Romance (-10g)
                      </button>
                    )}
                  </div>

                  {loveSearchMessage && (
                    <div className="bg-amber-100/70 border border-amber-900/20 p-3 rounded-lg text-xs text-amber-950 font-serif leading-relaxed italic text-center animate-fade-in">
                      {loveSearchMessage}
                    </div>
                  )}

                  {/* Spousal Children Attempt */}
                  {player.spouseId && (() => {
                    const spouseChar = gameState.characters[player.spouseId];
                    if (!spouseChar) return null;
                    const spouseAge = gameState.worldYear - spouseChar.birthYear;
                    const babyChance = getBabySuccessChance(player, spouseAge, age);
                    return (
                      <div className="bg-amber-900/5 border border-amber-950/10 p-4 rounded-xl flex justify-between items-center animate-fade-in">
                        <div>
                          <h4 className="font-serif font-bold text-sm text-amber-950">Expand Your Dynasty</h4>
                          <p className="text-[10px] text-slate-500 leading-normal italic">
                            Try conceiving a biological child with your spouse. (Fertility Rate: {babyChance}%)
                          </p>
                        </div>
                        <button
                          onClick={handleTryBaby}
                          className="bg-amber-900 hover:bg-amber-800 text-amber-100 px-4 py-2 rounded-xl font-serif text-xs font-semibold cursor-pointer shadow-sm disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
                          disabled={babyChance <= 0}
                        >
                          {babyChance <= 0 ? 'Conception Impossible' : 'Try For Baby'}
                        </button>
                      </div>
                    );
                  })()}

                  {/* List of active relationships */}
                  <div className="space-y-3">
                    <h3 className="font-serif font-bold text-sm text-amber-950 tracking-wider uppercase">
                      Known Relations
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {player.relationships.length === 0 ? (
                        <p className="text-xs text-slate-500 italic font-serif">You have no active relationships. Seek a partner or connect with family.</p>
                      ) : (
                        player.relationships.map((rel) => {
                          const other = gameState.characters[rel.otherId];
                          if (!other) return null;
                          const isDead = !other.alive;
                          return (
                            <div key={rel.otherId} className="bg-white/80 border border-amber-900/10 rounded-xl p-4 shadow-sm flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h4 className={`font-serif font-bold text-sm ${isDead ? 'line-through text-slate-400' : 'text-amber-950'}`}>
                                      {other.firstName} {other.lastName}
                                    </h4>
                                    <span className="text-[10px] text-slate-500 capitalize">{rel.kind} • {isDead ? 'Deceased' : `Age ${gameState.worldYear - other.birthYear}`}</span>
                                  </div>
                                  <span className="bg-amber-100 text-amber-950 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                    Bond: {rel.strength}
                                  </span>
                                </div>
                                <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                                  <div className="bg-amber-900 h-full" style={{ width: `${rel.strength}%` }}></div>
                                </div>
                              </div>

                              {!isDead && (
                                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                                  <button
                                    onClick={() => setSelectedRelationId(rel.otherId)}
                                    className="bg-amber-900/10 hover:bg-amber-900/20 text-amber-950 px-3 py-1.5 rounded-lg text-[10px] font-serif font-bold cursor-pointer"
                                  >
                                    Interact...
                                  </button>
                                  {rel.kind === 'friend' && rel.strength >= 75 && !player.spouseId && (() => {
                                    const proposalChance = getMarriageSuccessChance(player, rel.strength, age);
                                    return (
                                      <button
                                        onClick={() => handlePropose(rel.otherId)}
                                        className="bg-amber-900 hover:bg-amber-800 text-amber-100 px-3 py-1.5 rounded-lg text-[10px] font-serif font-semibold cursor-pointer shadow-sm flex items-center gap-1"
                                      >
                                        Propose Marriage (-100g) <span className="bg-amber-800 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold">{proposalChance}%</span>
                                      </button>
                                    );
                                  })()}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 4: MAGE STUDIES */}
              {activeTab === 'study' && (
                <motion.div
                  key="tab-study"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  {studyMessage && (
                    <div className="bg-amber-100/70 border border-amber-900/20 p-3 rounded-lg text-xs text-amber-950 font-serif leading-relaxed italic text-center animate-fade-in">
                      {studyMessage}
                    </div>
                  )}

                  <p className="text-xs text-slate-500 italic font-serif leading-relaxed">
                    By studying magical transcripts and enrolling in academy disciplines, you can expand your intelligence and mana parameters, qualifying you for powerful arch-mage occupations.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    
                    {/* Basic scrolls */}
                    {(() => {
                      const bChance = getStudySuccessChance(player, 'basic', age);
                      return (
                        <div className="bg-white/80 border border-amber-900/10 rounded-xl p-4 flex flex-col justify-between shadow-sm">
                          <div>
                            <h4 className="font-serif font-bold text-sm text-amber-950">Scribe Apprenticeship</h4>
                            <p className="text-[10px] text-slate-500 italic leading-normal mt-1">
                              Buy scrolls, historical diaries, and fine inkwells to master reading and calligraphy.
                            </p>
                            <div className="text-[9px] text-emerald-700 font-bold font-serif mt-2">
                              Prereq: None
                            </div>
                            <div className="text-[9px] text-amber-900 font-bold font-serif mt-0.5">
                              Perk: +12 Intelligence, unlocks Apprentice title
                            </div>
                            <div className="text-[9px] text-indigo-700 font-bold font-serif mt-1">
                              Success Rate: {bChance}%
                            </div>
                          </div>
                          <button
                            onClick={() => handleStudy('basic')}
                            className="bg-amber-900 hover:bg-amber-800 text-amber-100 px-4 py-2 rounded-lg text-xs font-serif font-bold cursor-pointer mt-4"
                          >
                            Enroll (15 gold)
                          </button>
                        </div>
                      );
                    })()}

                    {/* Academy Degree */}
                    {(() => {
                      const aChance = getStudySuccessChance(player, 'academy', age);
                      return (
                        <div className="bg-white/80 border border-amber-900/10 rounded-xl p-4 flex flex-col justify-between shadow-sm">
                          <div>
                            <h4 className="font-serif font-bold text-sm text-amber-950">The Grand Academy</h4>
                            <p className="text-[10px] text-slate-500 italic leading-normal mt-1">
                              Immerse yourself in geometry, economics, governance, and history under the realm's finest masters.
                            </p>
                            <div className="text-[9px] text-emerald-700 font-bold font-serif mt-2">
                              Prereq: 45 Intelligence
                            </div>
                            <div className="text-[9px] text-amber-900 font-bold font-serif mt-0.5">
                              Perk: +18 Intelligence, +10 Reputation
                            </div>
                            <div className="text-[9px] text-indigo-700 font-bold font-serif mt-1">
                              Success Rate: {aChance}%
                            </div>
                          </div>
                          <button
                            onClick={() => handleStudy('academy')}
                            className="bg-amber-900 hover:bg-amber-800 text-amber-100 px-4 py-2 rounded-lg text-xs font-serif font-bold cursor-pointer mt-4"
                            disabled={player.intelligence < 45}
                          >
                            Enroll (80 gold)
                          </button>
                        </div>
                      );
                    })()}

                    {/* Mage Guild */}
                    {(() => {
                      const mChance = getStudySuccessChance(player, 'magic', age);
                      return (
                        <div className="bg-white/80 border border-amber-900/10 rounded-xl p-4 flex flex-col justify-between shadow-sm">
                          <div>
                            <h4 className="font-serif font-bold text-sm text-amber-950">Mage Guild Initiation</h4>
                            <p className="text-[10px] text-slate-500 italic leading-normal mt-1">
                              Access rare libraries to summon spirits, project elementals, and transmute ores.
                            </p>
                            <div className="text-[9px] text-emerald-700 font-bold font-serif mt-2">
                              Prereq: 15 Mana sparks
                            </div>
                            <div className="text-[9px] text-amber-900 font-bold font-serif mt-0.5">
                              Perk: +20 Mana sparks, +10 Intellect
                            </div>
                            <div className="text-[9px] text-indigo-700 font-bold font-serif mt-1">
                              Success Rate: {mChance}%
                            </div>
                          </div>
                          <button
                            onClick={() => handleStudy('magic')}
                            className="bg-amber-900 hover:bg-amber-800 text-amber-100 px-4 py-2 rounded-lg text-xs font-serif font-bold cursor-pointer mt-4"
                            disabled={player.mana < 15}
                          >
                            Enroll (120 gold)
                          </button>
                        </div>
                      );
                    })()}

                  </div>
                </motion.div>
              )}

              {/* TAB 5: SAVE OPTIONS */}
              {activeTab === 'options' && (
                <motion.div
                  key="tab-options"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <h3 className="font-serif font-bold text-sm text-amber-950 tracking-wider uppercase border-b border-amber-900/10 pb-1">
                    World Timeline Preservation
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white/85 border border-amber-900/10 rounded-xl p-4 flex flex-col justify-between shadow-sm">
                      <div>
                        <h4 className="font-serif font-bold text-xs text-amber-950 uppercase tracking-wider">Save Current Progress</h4>
                        <p className="text-[10px] text-slate-500 leading-relaxed italic mt-1">
                          Persist your active family, stats, gold balance, and news history in this browser's library cache.
                        </p>
                      </div>
                      <button
                        onClick={handleManualSave}
                        className="bg-amber-900 hover:bg-amber-800 text-amber-100 rounded-lg py-2 text-xs font-serif font-bold cursor-pointer mt-4 flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Save size={12} /> Save Progress
                      </button>
                    </div>

                    <div className="bg-white/85 border border-amber-900/10 rounded-xl p-4 flex flex-col justify-between shadow-sm">
                      <div>
                        <h4 className="font-serif font-bold text-xs text-rose-950 uppercase tracking-wider">Wipe World Cache</h4>
                        <p className="text-[10px] text-slate-500 leading-relaxed italic mt-1">
                          Erase all saved lives, characters, and kingdom statistics, reset timeline, and begin completely anew.
                        </p>
                      </div>
                      <button
                        onClick={handleWipeWorld}
                        className="bg-rose-900 hover:bg-rose-800 text-rose-100 rounded-lg py-2 text-xs font-serif font-bold cursor-pointer mt-4 flex items-center justify-center gap-1.5 shadow-sm border border-rose-950"
                      >
                        <LogOut size={12} /> Wipe Saved World
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>

        </div>

      </div>

      {/* Relationship Action Modal */}
      {selectedRelationId && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-amber-50 border-4 border-amber-900 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="bg-amber-900 text-amber-100 py-3 px-6 flex justify-between items-center border-b-2 border-amber-950">
              <span className="font-serif text-xs uppercase tracking-widest font-bold">
                Interact with {gameState.characters[selectedRelationId]?.firstName}
              </span>
              <button 
                onClick={() => { setSelectedRelationId(null); setRelationMessage(null); }}
                className="text-amber-300 hover:text-amber-100 text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="p-6 space-y-4">
              {relationMessage ? (
                <div className="bg-amber-100 border border-amber-900/15 p-4 rounded-xl text-center font-serif text-sm italic text-slate-800 leading-relaxed mb-4">
                  "{relationMessage}"
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic text-center font-serif">
                  Spend time, converse, or support your loved ones to build stronger bonds.
                </p>
              )}

              <div className="grid grid-cols-1 gap-2.5">
                <button
                  onClick={() => handleRelationInteract(selectedRelationId, 'talk')}
                  className="w-full bg-white hover:bg-amber-100/50 border border-amber-900/30 p-3 rounded-xl text-left font-serif text-xs font-semibold text-amber-950 flex justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-1.5"><MessageCircle size={14} className="text-amber-700" /> Have deep chat</span>
                  <span className="text-emerald-700 font-bold">+Bond (Free)</span>
                </button>
                <button
                  onClick={() => handleRelationInteract(selectedRelationId, 'spend_time')}
                  className="w-full bg-white hover:bg-amber-100/50 border border-amber-900/30 p-3 rounded-xl text-left font-serif text-xs font-semibold text-amber-950 flex justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-1.5"><Smile size={14} className="text-amber-700" /> Buy spiced cider together</span>
                  <span className="text-emerald-700 font-bold">++Bond (-5g)</span>
                </button>
                <button
                  onClick={() => handleRelationInteract(selectedRelationId, 'give_gift')}
                  className="w-full bg-white hover:bg-amber-100/50 border border-amber-900/30 p-3 rounded-xl text-left font-serif text-xs font-semibold text-amber-950 flex justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-1.5"><Gift size={14} className="text-amber-700" /> Present silver ring</span>
                  <span className="text-emerald-700 font-bold">+++Bond (-25g)</span>
                </button>
                {(() => {
                  const relObj = player.relationships.find(r => r.otherId === selectedRelationId);
                  const otherChar = gameState.characters[selectedRelationId];
                  const loanSuccessChance = (relObj && otherChar) ? getAskMoneySuccessChance(player, relObj.strength, otherChar.money) : 0;
                  return (
                    <button
                      onClick={() => handleRelationInteract(selectedRelationId, 'ask_money')}
                      className="w-full bg-white hover:bg-amber-100/50 border border-amber-900/30 p-3 rounded-xl text-left font-serif text-xs font-semibold text-amber-950 flex justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        <Coins size={14} className="text-amber-700" /> Request gold loan 
                        <span className="text-[10px] text-slate-500 font-bold">({loanSuccessChance}% chance)</span>
                      </span>
                      <span className="text-slate-500 font-bold">Receive 10-40g</span>
                    </button>
                  );
                })()}
              </div>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
