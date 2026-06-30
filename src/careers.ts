import { Character, EducationLevel } from './types';

export interface CareerDef {
  title: string;
  category: string;
  baseSalary: number;
  requirements: {
    minAge?: number;
    education?: EducationLevel[];
    minStats?: {
      strength?: number;
      intelligence?: number;
      charisma?: number;
      mana?: number;
    };
    minMoney?: number;
    isNoble?: boolean;
    maxReputation?: number; // for shady careers
  };
  organizationNames: string[];
  promotions?: string[]; // next levels of careers
}

export const CAREER_LIST: Record<string, CareerDef> = {
  'Peasant Farmer': {
    title: 'Peasant Farmer',
    category: 'Labor',
    baseSalary: 10,
    requirements: {},
    organizationNames: ['Greenfield Farms', 'Wheatfields Guild', 'Valley Crops', 'Whispering Meadows'],
    promotions: ['Farm Overseer', 'Agricultural Master']
  },
  'Apprentice Miner': {
    title: 'Apprentice Miner',
    category: 'Labor',
    baseSalary: 15,
    requirements: { minStats: { strength: 40 } },
    organizationNames: ['Irondeep Miners', 'Glimmervain Excavations', 'Coal-Seam Syndicate'],
    promotions: ['Master Miner', 'Tunnel Chief']
  },
  'Apprentice Scribe': {
    title: 'Apprentice Scribe',
    category: 'Scholarship',
    baseSalary: 18,
    requirements: { minStats: { intelligence: 45 } },
    organizationNames: ['High Citadel Archives', 'Scribes Guild', 'Town Records Office'],
    promotions: ['Royal Scribe', 'Grand Archivist']
  },
  'Mage Apprentice': {
    title: 'Mage Apprentice',
    category: 'Arcane',
    baseSalary: 20,
    requirements: { minStats: { mana: 30, intelligence: 45 } },
    organizationNames: ['Silver Spire Academy', 'Order of the Blue Star', 'Arcane Institute'],
    promotions: ['Mage Adept', 'Archmage']
  },
  'Town Guard': {
    title: 'Town Guard',
    category: 'Military',
    baseSalary: 25,
    requirements: { minStats: { strength: 45 } },
    organizationNames: ['Citadel Watch', 'Iron Patrol', 'Riverbend Watch'],
    promotions: ['Guard Captain', 'Warden of the Watch']
  },
  'Squire': {
    title: 'Squire',
    category: 'Military',
    baseSalary: 30,
    requirements: { minStats: { strength: 50, charisma: 40 }, isNoble: true },
    organizationNames: ['Order of the Silver Chalice', 'Eldorian Royal Cavalry', 'Emperor\'s Vanguard'],
    promotions: ['Knight Commander', 'Grand Paladin']
  },
  'Merchant Apprentice': {
    title: 'Merchant Apprentice',
    category: 'Commerce',
    baseSalary: 22,
    requirements: { minStats: { charisma: 45 } },
    organizationNames: ['Golden Scales Union', 'Whisper Isles Trading Co.', 'Silk Road Cartel'],
    promotions: ['Guild Merchant', 'Trade Prince']
  },
  'Smuggler': {
    title: 'Smuggler',
    category: 'Roguish',
    baseSalary: 35,
    requirements: { minStats: { charisma: 40, strength: 35 } },
    organizationNames: ['The Velvet Dagger', 'Shadow Syndicate', 'Scurvy Dogs Crew'],
    promotions: ['Rogue Captain', 'Shadow Lord']
  },
  'Alchemist Assistant': {
    title: 'Alchemist Assistant',
    category: 'Arcane',
    baseSalary: 24,
    requirements: { minStats: { intelligence: 50 } },
    organizationNames: ['Emberfall Apothecary', 'Grand Alchemy Lab', 'Philosopher\'s Workshop'],
    promotions: ['Royal Alchemist', 'Grand Transmuter']
  }
};

// Next promotion steps definitions
export const PROMOTION_CAREERS: Record<string, { title: string; salary: number; reqStats: Record<string, number> }> = {
  'Farm Overseer': { title: 'Farm Overseer', salary: 25, reqStats: { charisma: 40 } },
  'Agricultural Master': { title: 'Agricultural Master', salary: 50, reqStats: { intelligence: 50, charisma: 50 } },
  
  'Master Miner': { title: 'Master Miner', salary: 35, reqStats: { strength: 60 } },
  'Tunnel Chief': { title: 'Tunnel Chief', salary: 70, reqStats: { strength: 70, charisma: 50 } },
  
  'Royal Scribe': { title: 'Royal Scribe', salary: 40, reqStats: { intelligence: 60 } },
  'Grand Archivist': { title: 'Grand Archivist', salary: 85, reqStats: { intelligence: 75, charisma: 55 } },
  
  'Mage Adept': { title: 'Mage Adept', salary: 55, reqStats: { mana: 55, intelligence: 60 } },
  'Archmage': { title: 'Archmage', salary: 120, reqStats: { mana: 80, intelligence: 80 } },
  
  'Guard Captain': { title: 'Guard Captain', salary: 50, reqStats: { strength: 60, charisma: 50 } },
  'Warden of the Watch': { title: 'Warden of the Watch', salary: 95, reqStats: { strength: 70, charisma: 65 } },
  
  'Knight Commander': { title: 'Knight Commander', salary: 65, reqStats: { strength: 65, charisma: 55 } },
  'Grand Paladin': { title: 'Grand Paladin', salary: 150, reqStats: { strength: 80, charisma: 75 } },
  
  'Guild Merchant': { title: 'Guild Merchant', salary: 60, reqStats: { charisma: 60, intelligence: 50 } },
  'Trade Prince': { title: 'Trade Prince', salary: 200, reqStats: { charisma: 80, intelligence: 70 } },
  
  'Rogue Captain': { title: 'Rogue Captain', salary: 75, reqStats: { charisma: 55, strength: 55 } },
  'Shadow Lord': { title: 'Shadow Lord', salary: 180, reqStats: { charisma: 75, strength: 70 } },
  
  'Royal Alchemist': { title: 'Royal Alchemist', salary: 60, reqStats: { intelligence: 65 } },
  'Grand Transmuter': { title: 'Grand Transmuter', salary: 130, reqStats: { intelligence: 80, mana: 50 } }
};

export function getEligibleCareers(player: Character, currentAge: number): string[] {
  const eligible: string[] = [];
  
  if (currentAge < 14) {
    return []; // Children under 14 cannot work
  }
  
  for (const [name, def] of Object.entries(CAREER_LIST)) {
    let qualified = true;
    
    // Default to age 18 for non-Labor trades, or use defined requirement
    const minAge = def.requirements.minAge || (def.category === 'Labor' ? 14 : 18);
    if (currentAge < minAge) {
      qualified = false;
    }
    
    if (def.requirements.isNoble && !player.isNoble) {
      qualified = false;
    }
    
    if (def.requirements.minStats) {
      const stats = def.requirements.minStats;
      if (stats.strength && player.strength < stats.strength) qualified = false;
      if (stats.intelligence && player.intelligence < stats.intelligence) qualified = false;
      if (stats.charisma && player.charisma < stats.charisma) qualified = false;
      if (stats.mana && player.mana < stats.mana) qualified = false;
    }
    
    if (qualified) {
      eligible.push(name);
    }
  }
  
  return eligible;
}

export function startCareer(player: Character, careerName: string, currentYear: number): void {
  const isPromotion = PROMOTION_CAREERS[careerName] !== undefined;
  let title = careerName;
  let organization = player.organization || '';
  let startSalary = 10;
  
  if (isPromotion) {
    const promo = PROMOTION_CAREERS[careerName];
    title = promo.title;
    startSalary = promo.salary;
  } else {
    const def = CAREER_LIST[careerName];
    if (def) {
      title = def.title;
      startSalary = def.baseSalary;
      organization = def.organizationNames[Math.floor(Math.random() * def.organizationNames.length)];
    }
  }
  
  // Close existing job in career history if any
  if (player.careerHistory.length > 0) {
    const last = player.careerHistory[player.careerHistory.length - 1];
    if (last.endAge === null) {
      last.endAge = currentYear - player.birthYear;
    }
  }
  
  player.occupation = title;
  player.organization = organization;
  player.careerHistory.push({
    title,
    organization,
    startAge: currentYear - player.birthYear,
    endAge: null
  });
}

export function quitCareer(player: Character, currentYear: number): void {
  if (player.careerHistory.length > 0) {
    const last = player.careerHistory[player.careerHistory.length - 1];
    if (last.endAge === null) {
      last.endAge = currentYear - player.birthYear;
    }
  }
  player.occupation = 'Unemployed';
  player.organization = 'None';
}

export function checkPromotion(player: Character, currentYear: number): string | null {
  if (player.occupation === 'Unemployed') return null;
  
  // Find current career definition
  let careerDef: CareerDef | undefined = undefined;
  let currentBase = player.occupation;
  
  // Check if we can find it in the core list
  for (const [name, def] of Object.entries(CAREER_LIST)) {
    if (def.title === currentBase || def.promotions?.includes(currentBase)) {
      careerDef = def;
      break;
    }
  }
  
  if (!careerDef || !careerDef.promotions) return null;
  
  // Find next possible promotion in the array
  const currentIdx = careerDef.promotions.indexOf(currentBase);
  let nextPromo: string | null = null;
  
  if (currentIdx === -1) {
    // Current is base career, next is the first promotion
    nextPromo = careerDef.promotions[0];
  } else if (currentIdx < careerDef.promotions.length - 1) {
    // There is a higher tier
    nextPromo = careerDef.promotions[currentIdx + 1];
  }
  
  if (!nextPromo) return null;
  
  const promoData = PROMOTION_CAREERS[nextPromo];
  if (!promoData) return null;
  
  // Check stats requirement for promotion
  let qualified = true;
  for (const [stat, value] of Object.entries(promoData.reqStats)) {
    const currentVal = (player as any)[stat] || 0;
    if (currentVal < value) {
      qualified = false;
      break;
    }
  }
  
  if (qualified && Math.random() < 0.4) {
    // 40% chance of promotion if qualified
    return nextPromo;
  }
  
  return null;
}

export function getSalary(occupation: string): number {
  if (occupation === 'Unemployed') return 0;
  
  const promo = PROMOTION_CAREERS[occupation];
  if (promo) return promo.salary;
  
  const base = CAREER_LIST[occupation];
  if (base) return base.baseSalary;
  
  return 10; // Default fallback
}
