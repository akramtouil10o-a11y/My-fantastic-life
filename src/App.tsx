import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameState, Character, Gender, Race, BackgroundType } from './types';
import { 
  createPlayerCharacter, 
  generateFamily, 
  START_YEAR, 
  loadGame, 
  hasSavedGame, 
  deleteSavedGame,
  saveGame 
} from './world';
import CharacterCreator from './components/CharacterCreator';
import MainDashboard from './components/MainDashboard';
import { 
  BookOpen, Sparkles, Shield, Coins, Award, Users, 
  Skull, Play, RefreshCw, Feather, UserCheck, Flame, Languages 
} from 'lucide-react';
import { TRANSLATIONS, Language } from './utils/translations';

type Screen = 'MENU' | 'CREATOR' | 'GAME' | 'DEATH';

export default function App() {
  const [screen, setScreen] = useState<Screen>('MENU');
  const [gameState, setGameState] = useState<GameState>({
    worldYear: START_YEAR,
    playerCharacterId: '',
    characters: {},
    newsHistory: [],
    trackedCharacterIds: []
  });
  
  // Multi-language state
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('infinite_life_language') as Language) || 'en';
  });

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('infinite_life_language', lang);
  };

  const t = (key: string) => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS['en']?.[key] || key;
  };

  // Checking if save game exists
  const [savedExists, setSavedExists] = useState(false);

  useEffect(() => {
    setSavedExists(hasSavedGame());
  }, [screen]);

  // Handle loading game
  const handleLoadGame = () => {
    const loaded = loadGame();
    if (loaded) {
      setGameState(loaded);
      
      // Determine if player is still alive
      const player = loaded.characters[loaded.playerCharacterId];
      if (player && player.alive) {
        setScreen('GAME');
      } else {
        setScreen('DEATH');
      }
    }
  };

  // Birth a completely new player
  const handleBirth = (data: {
    firstName: string;
    lastName: string;
    gender: Gender;
    race: Race;
    kingdom: string;
    city: string;
    background: BackgroundType;
  }) => {
    const initialWorld: GameState = {
      worldYear: START_YEAR,
      playerCharacterId: '',
      characters: {},
      newsHistory: [
        { year: START_YEAR, text: `The peaceful era of the realm continues under the starry skies.` }
      ],
      trackedCharacterIds: []
    };

    const player = createPlayerCharacter(
      initialWorld,
      data.firstName,
      data.lastName,
      data.gender,
      data.race,
      data.kingdom,
      data.city,
      data.background
    );

    initialWorld.playerCharacterId = player.id;
    initialWorld.characters[player.id] = player;
    initialWorld.trackedCharacterIds.push(player.id);

    // Generate family
    const family = generateFamily(initialWorld, player, player.isNoble);
    for (const [id, char] of Object.entries(family)) {
      initialWorld.characters[id] = char;
      initialWorld.trackedCharacterIds.push(id);
    }

    setGameState(initialWorld);
    saveGame(initialWorld);
    setScreen('GAME');
  };

  // Render player's death summary & lineage options
  const player = gameState.characters[gameState.playerCharacterId];
  const age = player ? gameState.worldYear - player.birthYear : 0;
  
  // Find surviving children to continue lineage
  const survivingChildren: Character[] = [];
  if (player && player.childrenIds) {
    player.childrenIds.forEach(id => {
      const child = gameState.characters[id];
      if (child && child.alive) {
        survivingChildren.push(child);
      }
    });
  }

  // Choose a child to continue playing
  const handleContinueAsChild = (childId: string) => {
    setGameState(prev => {
      const copy = JSON.parse(JSON.stringify(prev)) as GameState;
      const child = copy.characters[childId];
      if (!child) return prev;

      // Transfer some portion of the parents' money as inheritance
      const parent = copy.characters[copy.playerCharacterId];
      const inheritance = parent ? Math.floor(parent.money * 0.5) : 0;
      child.money += inheritance;

      // Make child the new player character
      child.isPlayer = true;
      child.eventLog.push(`Chronicle transfer: Decided to take up the mantle of your parent ${parent?.firstName} in Year ${copy.worldYear}, inheriting ${inheritance}g!`);
      
      copy.playerCharacterId = childId;
      saveGame(copy);
      return copy;
    });

    setScreen('GAME');
  };

  // Restart life entirely
  const handleRestartEntirely = () => {
    deleteSavedGame();
    setScreen('CREATOR');
  };

  // Watch for player death during gameplay
  useEffect(() => {
    if (screen === 'GAME' && player && !player.alive) {
      setScreen('DEATH');
    }
  }, [gameState, screen, player]);

  const isRTL = language === 'ar';

  return (
    <div 
      dir={isRTL ? "rtl" : "ltr"}
      className={`min-h-screen bg-slate-950 flex flex-col justify-between selection:bg-amber-900 selection:text-amber-100 overflow-x-hidden pb-10 ${isRTL ? 'font-serif' : ''}`}
    >
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-900/10 via-slate-950 to-slate-950 pointer-events-none z-0" />

      {/* Dynamic Header with Language Switcher */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-4 pt-4 flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-amber-900/10 pb-4">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setScreen('MENU')}>
          <BookOpen size={24} className="text-amber-500" />
          <span className="font-serif text-lg font-bold text-amber-100 tracking-wide">
            {t('title')}
          </span>
          <span className="text-[10px] bg-amber-950 text-amber-300 px-2 py-0.5 rounded border border-amber-800/30 font-mono">
            v1.2
          </span>
        </div>
        
        {/* Languages Switcher */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 bg-slate-900/60 p-1 rounded-xl border border-amber-900/20">
          <Languages size={14} className="text-amber-500/80 mx-1.5" />
          {([
            { code: 'en', flag: '🇬🇧', label: 'EN' },
            { code: 'ar', flag: '🇸🇦', label: 'العربية' },
            { code: 'fr', flag: '🇫🇷', label: 'FR' },
            { code: 'es', flag: 'ES', label: 'ES' },
            { code: 'ja', flag: '🇯🇵', label: '日本語' }
          ] as const).map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleSetLanguage(lang.code)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-serif font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                language === lang.code
                  ? 'bg-amber-900 text-amber-100 shadow-md scale-105'
                  : 'text-slate-400 hover:text-amber-200 hover:bg-slate-800/50'
              }`}
            >
              <span>{lang.flag}</span>
              <span>{lang.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Router */}
      <main className="relative z-10 flex-grow flex items-center justify-center">
        <AnimatePresence mode="wait">

          {/* SCREEN 1: MENU */}
          {screen === 'MENU' && (
            <motion.div
              key="menu-screen"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-xl w-full mx-4 text-center space-y-8 py-16"
            >
              <div className="space-y-3">
                <motion.div 
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
                  className="w-20 h-20 bg-amber-900/35 border-2 border-amber-500/50 rounded-2xl flex items-center justify-center mx-auto shadow-2xl"
                >
                  <BookOpen size={40} className="text-amber-400" />
                </motion.div>
                
                <h1 className="font-serif text-4xl md:text-5xl font-extrabold tracking-tight text-amber-100 uppercase">
                  {t('title')}
                </h1>
                <p className="font-serif text-amber-500/80 text-xs md:text-sm tracking-widest uppercase">
                  {t('subtitle')}
                </p>
                <p className="text-xs font-mono text-amber-500/60 tracking-wider">
                  (the developper:akram touil😎)
                </p>
              </div>

              <div className="bg-amber-50/95 border-2 border-amber-900/40 p-6 md:p-8 rounded-2xl shadow-2xl space-y-5 text-slate-800">
                <p className="font-serif text-xs md:text-sm text-slate-600 leading-relaxed italic">
                  {t('tagline')}
                </p>

                <div className="grid grid-cols-1 gap-3 pt-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setScreen('CREATOR')}
                    className="w-full bg-amber-900 hover:bg-amber-800 text-amber-100 py-3.5 rounded-xl font-serif font-bold tracking-wider uppercase border border-amber-950 cursor-pointer shadow-md flex items-center justify-center gap-2"
                  >
                    <Play size={16} /> {t('forge_fate')}
                  </motion.button>

                  {savedExists && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleLoadGame}
                      className="w-full bg-amber-100/50 hover:bg-amber-100 border border-amber-900/30 text-amber-950 py-3.5 rounded-xl font-serif font-bold tracking-wider uppercase cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Feather size={16} /> {t('load_chronicle')}
                    </motion.button>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* SCREEN 2: CREATOR */}
          {screen === 'CREATOR' && (
            <motion.div
              key="creator-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <CharacterCreator onBirth={handleBirth} language={language} />
            </motion.div>
          )}

          {/* SCREEN 3: GAMEPLAY DASHBOARD */}
          {screen === 'GAME' && (
            <motion.div
              key="game-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <MainDashboard 
                gameState={gameState} 
                setGameState={setGameState} 
                onRestart={() => setScreen('MENU')}
                language={language}
              />
            </motion.div>
          )}

          {/* SCREEN 4: DEATH SUMMARY & LINEAGE */}
          {screen === 'DEATH' && player && (
            <motion.div
              key="death-screen"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl w-full mx-4 my-8"
            >
              <div className="bg-amber-50 border-4 border-amber-950 rounded-2xl shadow-2xl overflow-hidden text-slate-800">
                
                {/* Banner */}
                <div className="bg-slate-950 text-amber-100 py-8 px-6 border-b-4 border-amber-900 text-center relative">
                  <Skull size={48} className="text-amber-500/80 mx-auto mb-3" />
                  <h2 className="font-serif text-3xl md:text-4xl tracking-wide font-extrabold uppercase text-amber-200">
                    {t('deceased_title')}
                  </h2>
                  <p className="font-serif text-xs text-amber-500/80 tracking-widest uppercase mt-1">
                    {t('deceased_subtitle')}
                  </p>
                </div>

                <div className="p-6 md:p-8 space-y-6">
                  
                  {/* Death card summary */}
                  <div className="text-center space-y-2 border-b border-amber-900/10 pb-5">
                    <h3 className="font-serif text-xl font-bold text-amber-950">{player.firstName} {player.lastName}</h3>
                    <p className="font-serif text-xs text-slate-500">
                      A {t(player.race.toLowerCase().replace('-', ''))} {t('commoner')} • {t('age')} {age} ({t('year_abbr')})
                    </p>
                    <p className="text-xs font-semibold text-rose-800 font-serif mt-2 italic">
                      {t('died_due')}: {player.deathCause || 'Natural causes'}
                    </p>
                  </div>

                  {/* Summary Grid stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="bg-amber-100/40 border border-amber-900/10 p-3 rounded-xl">
                      <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-semibold">{t('gold')}</span>
                      <span className="font-bold text-amber-950 flex items-center justify-center gap-1 mt-0.5 text-sm">
                        <Coins size={12} className="text-amber-600" /> {player.money}g
                      </span>
                    </div>
                    <div className="bg-amber-100/40 border border-amber-900/10 p-3 rounded-xl">
                      <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-semibold">{t('final_profession')}</span>
                      <span className="font-bold text-amber-950 text-xs block mt-0.5 truncate" title={player.occupation}>
                        {player.occupation}
                      </span>
                    </div>
                    <div className="bg-amber-100/40 border border-amber-900/10 p-3 rounded-xl">
                      <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-semibold">{t('fame')}</span>
                      <span className="font-bold text-amber-950 text-sm block mt-0.5">
                        {player.fame} / 100
                      </span>
                    </div>
                    <div className="bg-amber-100/40 border border-amber-900/10 p-3 rounded-xl">
                      <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-semibold">{t('reputation')}</span>
                      <span className="font-bold text-amber-950 text-sm block mt-0.5">
                        {player.reputation} / 100
                      </span>
                    </div>
                  </div>

                  {/* Career records */}
                  {player.careerHistory && player.careerHistory.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-serif font-bold text-xs text-amber-950 uppercase tracking-wider">{t('career_chronicles')}:</h4>
                      <div className="space-y-1.5 max-h-32 overflow-y-auto pr-2">
                        {player.careerHistory.map((rec, idx) => (
                          <div key={idx} className="bg-white/50 border border-amber-900/5 p-2 rounded text-xs font-serif flex justify-between">
                            <span>{rec.title} ({rec.organization})</span>
                            <span className="text-slate-500 font-mono">{t('age')} {rec.startAge} - {rec.endAge !== null ? rec.endAge : age}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sibling/Child counts */}
                  <div className="bg-amber-900/5 border border-amber-950/10 p-4 rounded-xl text-center space-y-1">
                    <p className="text-xs font-serif text-slate-700 leading-normal">
                      With your departure, your children and bloodline continue their journeys across the kingdoms.
                    </p>
                  </div>

                  {/* Lineage continuing block */}
                  <div className="space-y-4 pt-4 border-t border-amber-900/10">
                    {survivingChildren.length > 0 ? (
                      <div className="space-y-3">
                        <h4 className="font-serif font-bold text-sm text-amber-950 flex items-center gap-1">
                          <Users size={16} className="text-amber-800" /> {t('continue_lineage')}:
                        </h4>
                        <p className="text-[10px] text-slate-500 italic font-serif">
                          {t('continue_lineage_desc')}
                        </p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {survivingChildren.map(child => (
                            <button
                              key={child.id}
                              onClick={() => handleContinueAsChild(child.id)}
                              className="bg-white hover:bg-amber-100 border border-amber-900/25 hover:border-amber-900/60 p-3 rounded-xl text-left font-serif text-xs transition-all flex justify-between items-center cursor-pointer shadow-sm group"
                            >
                              <div>
                                <span className="font-bold text-amber-950 block group-hover:text-amber-900">
                                  {child.firstName} {child.lastName}
                                </span>
                                <span className="text-[10px] text-slate-500 capitalize">
                                  {t(child.gender)} {t(child.race.toLowerCase().replace('-', ''))} • {t('age')} {gameState.worldYear - child.birthYear}
                                </span>
                              </div>
                              <span className="text-amber-800 font-bold opacity-0 group-hover:opacity-100 transition-opacity">➔</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic font-serif text-center">
                        {t('no_offspring')}
                      </p>
                    )}

                    {/* Start new life or menu */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-2">
                      <button
                        onClick={handleRestartEntirely}
                        className="flex-grow bg-amber-900 hover:bg-amber-800 text-amber-100 py-3 rounded-xl font-serif text-xs font-bold tracking-wider uppercase border border-amber-950 cursor-pointer text-center"
                      >
                        {t('rebirth_anew')}
                      </button>
                      <button
                        onClick={() => setScreen('MENU')}
                        className="px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-serif text-xs font-semibold cursor-pointer text-center"
                      >
                        {t('main_menu')}
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

    </div>
  );
}
