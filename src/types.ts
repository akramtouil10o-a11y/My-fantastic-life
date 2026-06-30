export type Gender = 'male' | 'female';

export type Race = 'Human' | 'Elf' | 'Dwarf' | 'Half-Orc' | 'Halfling' | 'Tiefling';

export type BackgroundType = 'Peasant' | 'Merchant' | 'Noble';

export type EducationLevel = 'None' | 'Apprentice' | 'Academy' | 'Mage Guild' | 'Grand University';

export interface CareerRecord {
  title: string;
  organization: string;
  startAge: number;
  endAge: number | null;
}

export interface Relationship {
  otherId: string;
  kind: 'father' | 'mother' | 'sibling' | 'spouse' | 'child' | 'friend' | 'rival';
  strength: number; // 0-100
}

export interface Character {
  id: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  race: Race;
  birthYear: number;
  birthCity: string;
  birthKingdom: string;
  isPlayer: boolean;
  isNoble: boolean;
  title: string; // e.g. Lord, Lady, Commoner, Knight, Archmage
  
  // Stats (0-100)
  health: number;
  happiness: number;
  intelligence: number;
  strength: number;
  charisma: number;
  mana: number;
  
  money: number; // in Gold pieces (g)
  reputation: number; // 0-100
  fame: number; // 0-100
  education: EducationLevel;
  occupation: string; // e.g. "Unemployed", "Peasant Farmer"
  organization: string; // e.g. "Wheatfields", "Royal Court"
  
  alive: boolean;
  deathCause: string | null;
  deathYear: number | null;
  
  // Relationships
  fatherId: string | null;
  motherId: string | null;
  spouseId: string | null;
  childrenIds: string[];
  relationships: Relationship[];
  
  careerHistory: CareerRecord[];
  eventLog: string[];
  triggeredEventIds?: string[];
}

export interface Kingdom {
  name: string;
  capital: string;
  ruler: string;
  description: string;
  specialty: string;
}

export interface EventChoice {
  label: string;
  effect: (character: Character, world: any) => {
    outcome: string;
    statChanges: {
      health?: number;
      happiness?: number;
      intelligence?: number;
      strength?: number;
      charisma?: number;
      mana?: number;
      money?: number;
      reputation?: number;
      fame?: number;
    };
  };
}

export interface GameEvent {
  id: string;
  text: string;
  category: 'childhood' | 'career' | 'relationship' | 'random' | 'race' | 'kingdom';
  triggerCondition?: (character: Character, world: any) => boolean;
  choices: EventChoice[];
}

export interface NewsLog {
  year: number;
  text: string;
}

export interface GameState {
  worldYear: number;
  playerCharacterId: string;
  characters: Record<string, Character>;
  newsHistory: NewsLog[];
  trackedCharacterIds: string[]; // members of the family or significant others
}
