import { Character, Gender, Race, BackgroundType, EducationLevel, Kingdom, Relationship, NewsLog, GameState } from './types';
import { randomFirstName, randomSurname, randomCity, randomWorldNews } from './names';
import { getSalary, checkPromotion, startCareer, quitCareer } from './careers';
import { 
  getRomanceSuccessChance, 
  getMarriageSuccessChance, 
  getBabySuccessChance, 
  getStudySuccessChance, 
  getAskMoneySuccessChance 
} from './utils/percentages';

export const START_YEAR = 1000;

export function clamp(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, val));
}

export function createRandomCharacter(
  id: string,
  birthYear: number,
  kingdom: string,
  city: string,
  gender?: Gender,
  lastName?: string,
  race?: Race,
  isNoble = false
): Character {
  const finalGender = gender || (Math.random() < 0.5 ? 'male' : 'female');
  const finalRace = race || (['Human', 'Elf', 'Dwarf', 'Half-Orc', 'Halfling', 'Tiefling'][Math.floor(Math.random() * 6)] as Race);
  const finalLastName = lastName || randomSurname(finalRace);
  const finalFirstName = randomFirstName(finalGender, finalRace);

  const isNobleRoll = isNoble || (Math.random() < 0.05); // 5% chance of NPC nobility
  const title = isNobleRoll ? (finalGender === 'male' ? 'Lord' : 'Lady') : 'Commoner';

  return {
    id,
    firstName: finalFirstName,
    lastName: finalLastName,
    gender: finalGender,
    race: finalRace,
    birthYear,
    birthCity: city,
    birthKingdom: kingdom,
    isPlayer: false,
    isNoble: isNobleRoll,
    title,
    health: Math.floor(Math.random() * 16) + 85, // 85-100
    happiness: Math.floor(Math.random() * 21) + 50, // 50-70
    intelligence: Math.floor(Math.random() * 31) + 30, // 30-60
    strength: Math.floor(Math.random() * 31) + 30, // 30-60
    charisma: Math.floor(Math.random() * 31) + 30, // 30-60
    mana: (finalRace === 'Elf' || finalRace === 'Tiefling') ? Math.floor(Math.random() * 26) : Math.floor(Math.random() * 11),
    money: isNobleRoll ? Math.floor(Math.random() * 4001) + 1000 : Math.floor(Math.random() * 151) + 10,
    reputation: isNobleRoll ? Math.floor(Math.random() * 21) + 55 : Math.floor(Math.random() * 31) + 40,
    fame: 0,
    education: 'None',
    occupation: 'Unemployed',
    organization: 'None',
    alive: true,
    deathCause: null,
    deathYear: null,
    fatherId: null,
    motherId: null,
    spouseId: null,
    childrenIds: [],
    relationships: [],
    careerHistory: [],
    eventLog: []
  };
}

export function generateFamily(
  state: GameState,
  player: Character,
  noble: boolean
): Record<string, Character> {
  const added: Record<string, Character> = {};
  const currentYear = state.worldYear;

  // 1. Father
  const fatherId = `char_father_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const fatherBirthYear = currentYear - (Math.floor(Math.random() * 19) + 22); // age 22-40 at birth
  const father = createRandomCharacter(
    fatherId,
    fatherBirthYear,
    player.birthKingdom,
    player.birthCity,
    'male',
    player.lastName,
    player.race,
    noble
  );
  added[fatherId] = father;

  // 2. Mother
  const motherId = `char_mother_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const motherBirthYear = currentYear - (Math.floor(Math.random() * 19) + 20); // age 20-38 at birth
  const mother = createRandomCharacter(
    motherId,
    motherBirthYear,
    player.birthKingdom,
    player.birthCity,
    'female',
    undefined, // random surname (will be changed to spouse)
    player.race,
    noble
  );
  mother.lastName = player.lastName; // Married surname
  added[motherId] = mother;

  // Bind spouse properties
  father.spouseId = motherId;
  mother.spouseId = fatherId;
  father.childrenIds.push(player.id);
  mother.childrenIds.push(player.id);

  player.fatherId = fatherId;
  player.motherId = motherId;

  // Establish family relationships
  father.relationships.push({ otherId: motherId, kind: 'spouse', strength: 75 });
  mother.relationships.push({ otherId: fatherId, kind: 'spouse', strength: 75 });
  
  father.relationships.push({ otherId: player.id, kind: 'child', strength: 80 });
  mother.relationships.push({ otherId: player.id, kind: 'child', strength: 80 });

  player.relationships.push({ otherId: fatherId, kind: 'father', strength: 80 });
  player.relationships.push({ otherId: motherId, kind: 'mother', strength: 80 });

  // 3. Siblings
  const numSiblings = Math.floor(Math.random() * 4); // 0 to 3 siblings
  for (let i = 0; i < numSiblings; i++) {
    const sibId = `char_sib_${i}_${Date.now()}`;
    const sibAgeOffset = Math.floor(Math.random() * 14) - 5; // ages -5 to +8 relative to player birth
    const sibBirthYear = currentYear - sibAgeOffset;
    const sib = createRandomCharacter(
      sibId,
      sibBirthYear,
      player.birthKingdom,
      player.birthCity,
      undefined,
      player.lastName,
      player.race,
      noble
    );
    added[sibId] = sib;

    sib.fatherId = fatherId;
    sib.motherId = motherId;
    father.childrenIds.push(sibId);
    mother.childrenIds.push(sibId);

    sib.relationships.push({ otherId: player.id, kind: 'sibling', strength: 65 });
    player.relationships.push({ otherId: sibId, kind: 'sibling', strength: 65 });
  }

  // Assign basic random careers to parents to breathe life into them
  const fatherJobs = ['Peasant Farmer', 'Apprentice Miner', 'Town Guard', 'Merchant Apprentice'];
  const motherJobs = ['Peasant Farmer', 'Apprentice Scribe', 'Alchemist Assistant', 'Merchant Apprentice'];
  
  startCareer(father, fatherJobs[Math.floor(Math.random() * fatherJobs.length)], fatherBirthYear + 18);
  if (Math.random() < 0.6) {
    startCareer(mother, motherJobs[Math.floor(Math.random() * motherJobs.length)], motherBirthYear + 18);
  }

  return added;
}

export function createPlayerCharacter(
  state: GameState,
  firstName: string,
  lastName: string,
  gender: Gender,
  race: Race,
  kingdom: string,
  city: string,
  background: BackgroundType
): Character {
  const currentYear = state.worldYear;

  const player: Character = {
    id: `player_${Date.now()}`,
    firstName,
    lastName,
    gender,
    race,
    birthYear: currentYear,
    birthCity: city,
    birthKingdom: kingdom,
    isPlayer: true,
    isNoble: background === 'Noble',
    title: background === 'Noble' ? (gender === 'male' ? 'Lord' : 'Lady') : 'Commoner',
    health: Math.floor(Math.random() * 16) + 85, // 85-100
    happiness: Math.floor(Math.random() * 21) + 50, // 50-70
    intelligence: Math.floor(Math.random() * 31) + 30, // 30-60
    strength: Math.floor(Math.random() * 31) + 30, // 30-60
    charisma: Math.floor(Math.random() * 31) + 30, // 30-60
    mana: (race === 'Elf' || race === 'Tiefling' || race === 'Human') ? Math.floor(Math.random() * 21) + 5 : Math.floor(Math.random() * 11),
    money: background === 'Peasant' ? Math.floor(Math.random() * 21) : background === 'Merchant' ? Math.floor(Math.random() * 251) + 50 : Math.floor(Math.random() * 4001) + 1000,
    reputation: background === 'Noble' ? Math.floor(Math.random() * 21) + 55 : 40,
    fame: 0,
    education: 'None',
    occupation: 'Unemployed',
    organization: 'None',
    alive: true,
    deathCause: null,
    deathYear: null,
    fatherId: null,
    motherId: null,
    spouseId: null,
    childrenIds: [],
    relationships: [],
    careerHistory: [],
    eventLog: []
  };

  player.eventLog.push(`Born in ${city}, ${kingdom} as a ${race} in a ${background} family.`);
  return player;
}

export function rollDeath(char: Character, currentYear: number): { dead: boolean; cause: string } {
  const age = currentYear - char.birthYear;
  if (age < 50) return { dead: false, cause: '' };

  // Base natural death chance increases rapidly with age
  let deathChance = 0;
  if (age >= 100) deathChance = 0.40;
  else if (age >= 90) deathChance = 0.20;
  else if (age >= 80) deathChance = 0.08;
  else if (age >= 70) deathChance = 0.04;
  else if (age >= 60) deathChance = 0.015;
  else if (age >= 50) deathChance = 0.005;

  // Health modifier: lower health increases death risk
  if (char.health < 30) deathChance += 0.05;
  if (char.health < 15) deathChance += 0.15;

  if (Math.random() < deathChance) {
    const causes = [
      'Old Age', 'Sickness', 'Weakened Heart', 'Sudden Stroke', 'Winter Chill', 'Mysterious Slumber'
    ];
    const cause = char.health < 30 ? 'Illness' : causes[Math.floor(Math.random() * causes.length)];
    return { dead: true, cause };
  }

  return { dead: false, cause: '' };
}

export function simulatePopulationYear(state: GameState): string[] {
  const logs: string[] = [];
  const currentYear = state.worldYear;

  for (const id of state.trackedCharacterIds) {
    const char = state.characters[id];
    if (!char || !char.alive || char.isPlayer) continue;

    const age = currentYear - char.birthYear;

    // Natural death roll for NPCs
    const dRoll = rollDeath(char, currentYear);
    if (dRoll.dead) {
      char.alive = false;
      char.deathYear = currentYear;
      char.deathCause = dRoll.cause;
      logs.push(`${char.firstName} ${char.lastName} (${char.occupation}) has passed away at age ${age} due to ${dRoll.cause}.`);
      continue;
    }

    // Passive stat updates for NPCs
    char.happiness = clamp(char.happiness + (Math.floor(Math.random() * 5) - 2));
    char.health = clamp(char.health + (Math.floor(Math.random() * 3) - 2));

    // Passive life changes for siblings & children (marriage / careers)
    if (age >= 18 && char.occupation === 'Unemployed') {
      const basicJobs = ['Peasant Farmer', 'Apprentice Miner', 'Town Guard', 'Merchant Apprentice'];
      const job = basicJobs[Math.floor(Math.random() * basicJobs.length)];
      startCareer(char, job, currentYear);
    }
  }

  return logs;
}

export function advanceWorldYear(state: GameState): { logs: string[]; playerDied: boolean; cause: string } {
  const currentYear = state.worldYear;
  const player = state.characters[state.playerCharacterId];
  const logs: string[] = [];

  if (!player || !player.alive) {
    return { logs: [], playerDied: true, cause: player?.deathCause || 'Unknown' };
  }

  // 1. Increment World Year
  state.worldYear += 1;
  const newYear = state.worldYear;
  const age = newYear - player.birthYear;

  // 2. Career ticks (salary and promotions)
  if (player.occupation !== 'Unemployed') {
    const salary = getSalary(player.occupation);
    player.money += salary;
    logs.push(`You earned ${salary} gold from your job as a ${player.occupation}.`);

    // Check for promotion
    const nextPromo = checkPromotion(player, newYear);
    if (nextPromo) {
      const oldJob = player.occupation;
      startCareer(player, nextPromo, newYear);
      logs.push(`🎉 Congratulations! You have been promoted from ${oldJob} to ${player.occupation}!`);
      player.eventLog.push(`Promoted to ${player.occupation} at age ${age}.`);
      player.happiness = clamp(player.happiness + 15);
      player.reputation = clamp(player.reputation + 8);
    }
  }

  // 3. Health degradation based on elderly age
  if (age >= 60) {
    player.health = clamp(player.health - (Math.floor(Math.random() * 3) + 1), 0, 100);
  }

  // 4. News update
  if (Math.random() < 0.7) {
    const news = randomWorldNews();
    state.newsHistory.push({ year: newYear, text: news });
  }

  // 5. Simulate rest of family
  const npcLogs = simulatePopulationYear(state);
  logs.push(...npcLogs);

  // 6. Death Check on Player
  if (player.health <= 0) {
    player.alive = false;
    player.deathYear = newYear;
    player.deathCause = 'Failing Health';
    player.eventLog.push(`Died of failing health at age ${age}.`);
    return { logs, playerDied: true, cause: 'Failing Health' };
  }

  const pDeathRoll = rollDeath(player, newYear);
  if (pDeathRoll.dead) {
    player.alive = false;
    player.deathYear = newYear;
    player.deathCause = pDeathRoll.cause;
    player.eventLog.push(`Died of ${pDeathRoll.cause} at age ${age}.`);
    return { logs, playerDied: true, cause: pDeathRoll.cause };
  }

  return { logs, playerDied: false, cause: '' };
}

// Interact with a relationship partner
export function interactWithRelation(
  player: Character,
  relationId: string,
  state: GameState,
  action: 'talk' | 'spend_time' | 'give_gift' | 'ask_money'
): { outcome: string; success: boolean; relationshipStrengthChange: number; moneyChange?: number } {
  const other = state.characters[relationId];
  if (!other || !other.alive) {
    return { outcome: 'This person is no longer in this world.', success: false, relationshipStrengthChange: 0 };
  }

  const relIndex = player.relationships.findIndex(r => r.otherId === relationId);
  if (relIndex === -1) {
    return { outcome: 'You do not have an established connection with them.', success: false, relationshipStrengthChange: 0 };
  }

  const rStrength = player.relationships[relIndex].strength;

  if (action === 'talk') {
    const strengthChange = Math.floor(Math.random() * 6) + 2; // +2 to +7
    player.relationships[relIndex].strength = clamp(rStrength + strengthChange);
    
    // Also update NPC back to player
    const otherRel = other.relationships.find(r => r.otherId === player.id);
    if (otherRel) otherRel.strength = clamp(otherRel.strength + strengthChange);

    return {
      outcome: `You had a warm, deep conversation with ${other.firstName}. You feel closer.`,
      success: true,
      relationshipStrengthChange: strengthChange
    };
  }

  if (action === 'spend_time') {
    if (player.money < 5) {
      return { outcome: 'You need at least 5 gold coins to buy drinks or pastries together.', success: false, relationshipStrengthChange: 0 };
    }
    player.money -= 5;
    const strengthChange = Math.floor(Math.random() * 11) + 4; // +4 to +14
    player.relationships[relIndex].strength = clamp(rStrength + strengthChange);

    const otherRel = other.relationships.find(r => r.otherId === player.id);
    if (otherRel) otherRel.strength = clamp(otherRel.strength + strengthChange);

    player.happiness = clamp(player.happiness + 5);

    return {
      outcome: `You treated ${other.firstName} to a mug of spiced cider at the local tavern. You laughed and had a wonderful time!`,
      success: true,
      relationshipStrengthChange: strengthChange,
      moneyChange: -5
    };
  }

  if (action === 'give_gift') {
    if (player.money < 25) {
      return { outcome: 'You need at least 25 gold to purchase a decent magical amulet or quality silver ring.', success: false, relationshipStrengthChange: 0 };
    }
    player.money -= 25;
    const strengthChange = Math.floor(Math.random() * 16) + 10; // +10 to +25
    player.relationships[relIndex].strength = clamp(rStrength + strengthChange);

    const otherRel = other.relationships.find(r => r.otherId === player.id);
    if (otherRel) otherRel.strength = clamp(otherRel.strength + strengthChange);

    return {
      outcome: `You gifted ${other.firstName} a beautiful silver brooch set with a tiny lapis stone. Their eyes shined with delight!`,
      success: true,
      relationshipStrengthChange: strengthChange,
      moneyChange: -25
    };
  }

  if (action === 'ask_money') {
    if (rStrength < 40) {
      return {
        outcome: `${other.firstName} frowns. "We aren't close enough for me to lend you gold, friend."`,
        success: false,
        relationshipStrengthChange: -5
      };
    }

    if (other.money < 15) {
      return {
        outcome: `${other.firstName} sighs. "I would help, but I am practically broke myself."`,
        success: false,
        relationshipStrengthChange: 0
      };
    }

    const chance = getAskMoneySuccessChance(player, rStrength, other.money);
    if (Math.random() * 100 > chance) {
      const dStrength = -4;
      player.relationships[relIndex].strength = clamp(rStrength + dStrength);
      const otherRel = other.relationships.find(r => r.otherId === player.id);
      if (otherRel) otherRel.strength = clamp(otherRel.strength + dStrength);
      return {
        outcome: `${other.firstName} hesitates and politely declines. "I'm sorry, I just can't spare any gold right now." (Success Rate: ${chance}%)`,
        success: false,
        relationshipStrengthChange: dStrength
      };
    }

    const giftAmount = Math.min(other.money, Math.floor(Math.random() * 30) + 10);
    other.money -= giftAmount;
    player.money += giftAmount;

    // decrease bond slightly because borrowing gold can cause friction
    const dStrength = -2;
    player.relationships[relIndex].strength = clamp(rStrength + dStrength);
    const otherRel = other.relationships.find(r => r.otherId === player.id);
    if (otherRel) otherRel.strength = clamp(otherRel.strength + dStrength);

    return {
      outcome: `${other.firstName} nods and hands you a heavy leather pouch containing ${giftAmount} gold coins. "Take care of yourself." (Success Rate: ${chance}%)`,
      success: true,
      relationshipStrengthChange: dStrength,
      moneyChange: giftAmount
    };
  }

  return { outcome: 'Invalid action', success: false, relationshipStrengthChange: 0 };
}

// Find romantic interest
export function searchForLove(state: GameState): { outcome: string; partner: Character | null } {
  const player = state.characters[state.playerCharacterId];
  if (!player || player.spouseId) {
    return { outcome: 'You are already married!', partner: null };
  }

  const age = state.worldYear - player.birthYear;
  if (age < 16) {
    return { outcome: 'You are too young to seek romance! Focus on growing up first.', partner: null };
  }

  if (player.money < 10) {
    return { outcome: 'You need at least 10 gold to go out and socialize at festivals to seek a partner.', partner: null };
  }

  player.money -= 10;

  const chance = getRomanceSuccessChance(player, age);
  if (Math.random() * 100 < chance) {
    const partnerId = `char_love_${Date.now()}`;
    const pAgeOffset = Math.floor(Math.random() * 7) - 3; // +/- 3 years
    const partnerBirthYear = state.worldYear - Math.max(18, age + pAgeOffset);

    const partner = createRandomCharacter(
      partnerId,
      partnerBirthYear,
      player.birthKingdom,
      player.birthCity,
      player.gender === 'male' ? 'female' : 'male',
      undefined,
      player.race,
      player.isNoble && Math.random() < 0.3
    );

    state.characters[partnerId] = partner;
    state.trackedCharacterIds.push(partnerId);

    // Establish romantic interest relationship
    player.relationships.push({ otherId: partnerId, kind: 'friend', strength: 50 }); // start as close friend/partner
    partner.relationships.push({ otherId: player.id, kind: 'friend', strength: 50 });

    return {
      outcome: `Success! At the midsummer bonfire festival, you lock eyes with ${partner.firstName} ${partner.lastName}, a handsome/beautiful ${partner.race}. You shared sweet wine and talked for hours! (Success Rate: ${chance}%)`,
      partner
    };
  } else {
    return {
      outcome: `You spent the weekend searching at festivals and taverns but only met boring, gossiping locals. (Success Rate: ${chance}%)`,
      partner: null
    };
  }
}

// Propose marriage
export function proposeMarriage(player: Character, partnerId: string, state: GameState): { outcome: string; success: boolean } {
  const partner = state.characters[partnerId];
  if (!partner || !partner.alive) {
    return { outcome: 'They are no longer with us.', success: false };
  }

  const rel = player.relationships.find(r => r.otherId === partnerId);
  if (!rel) return { outcome: 'You do not know them.', success: false };

  if (rel.strength < 75) {
    return {
      outcome: `${partner.firstName} blushes but shakes their head. "I like you, but our bond is not yet strong enough for marriage..."`,
      success: false
    };
  }

  if (player.money < 100) {
    return {
      outcome: `You do not have enough gold for a proper wedding ceremony and a modest stone home (Requires 100g).`,
      success: false
    };
  }

  const age = state.worldYear - player.birthYear;
  const chance = getMarriageSuccessChance(player, rel.strength, age);
  if (Math.random() * 100 < chance) {
    player.money -= 100;
    player.spouseId = partnerId;
    partner.spouseId = player.id;
    
    rel.kind = 'spouse';
    rel.strength = clamp(rel.strength + 15);

    const partnerRel = partner.relationships.find(r => r.otherId === player.id);
    if (partnerRel) {
      partnerRel.kind = 'spouse';
      partnerRel.strength = clamp(partnerRel.strength + 15);
    }

    partner.lastName = player.lastName; // Married name change
    player.eventLog.push(`Married ${partner.firstName} ${partner.lastName} in the year ${state.worldYear}.`);

    return {
      outcome: `💖 She/He said YES! Amidst the cheers of your loved ones, you wed ${partner.firstName} in a beautiful ceremony. They move into your home! (Success Rate: ${chance}%)`,
      success: true
    };
  } else {
    // proposal failed! They lose 25 gold on a fancy dinner or booking the hall, and relationship takes a hit
    const goldLost = Math.min(25, player.money);
    player.money -= goldLost;
    rel.strength = clamp(rel.strength - 15);
    const partnerRel = partner.relationships.find(r => r.otherId === player.id);
    if (partnerRel) partnerRel.strength = clamp(partnerRel.strength - 15);
    return {
      outcome: `${partner.firstName} hesitates, looks away, and gently hands back your ring. "I... I just don't think we are ready for a lifetime commitment yet. Let's not rush things..." You lost ${goldLost} gold preparing for the proposal, and your connection was strained. (Success Rate: ${chance}%)`,
      success: false
    };
  }
}

// Have children
export function tryForBaby(state: GameState): { outcome: string; child: Character | null } {
  const player = state.characters[state.playerCharacterId];
  if (!player || !player.spouseId) {
    return { outcome: 'You need a spouse to have children!', child: null };
  }

  const spouse = state.characters[player.spouseId];
  if (!spouse || !spouse.alive) {
    return { outcome: 'Your spouse is not alive.', child: null };
  }

  const playerAge = state.worldYear - player.birthYear;
  const spouseAge = state.worldYear - spouse.birthYear;
  const chance = getBabySuccessChance(player, spouseAge, playerAge);

  if (chance <= 0) {
    return { outcome: 'Conception is no longer possible due to advanced age (Fertility: 0%).', child: null };
  }

  if (Math.random() * 100 < chance) {
    const childId = `char_child_${Date.now()}`;
    const child = createRandomCharacter(
      childId,
      state.worldYear,
      player.birthKingdom,
      player.birthCity,
      undefined,
      player.lastName,
      player.race,
      player.isNoble
    );

    state.characters[childId] = child;
    state.trackedCharacterIds.push(childId);

    player.childrenIds.push(childId);
    spouse.childrenIds.push(childId);

    player.relationships.push({ otherId: childId, kind: 'child', strength: 80 });
    spouse.relationships.push({ otherId: childId, kind: 'child', strength: 80 });

    child.relationships.push({ otherId: player.id, kind: player.gender === 'male' ? 'father' : 'mother', strength: 80 });
    child.relationships.push({ otherId: spouse.id, kind: spouse.gender === 'male' ? 'father' : 'mother', strength: 80 });

    player.eventLog.push(`Your child ${child.firstName} was born in the year ${state.worldYear}.`);

    return {
      outcome: `👶 A miracle! Your baby ${child.firstName} ${child.lastName}, a healthy young ${child.gender} ${child.race}, is born into your family. (Fertility Rate: ${chance}%)`,
      child
    };
  } else {
    return {
      outcome: `You spent romantic evenings with your spouse, but no child was conceived this year. (Fertility Rate: ${chance}%)`,
      child: null
    };
  }
}

// Higher education upgrade
export function studyCourse(player: Character, state: GameState, type: 'basic' | 'academy' | 'magic'): { outcome: string; success: boolean } {
  const age = state.worldYear - player.birthYear;

  const chance = getStudySuccessChance(player, type, age);

  if (type === 'basic') {
    if (player.money < 15) return { outcome: 'You need 15 gold coins to buy learning scrolls and inks.', success: false };
    player.money -= 15;
    
    if (Math.random() * 100 < chance) {
      player.intelligence = clamp(player.intelligence + 12);
      player.education = 'Apprentice';
      return { outcome: `You studied under a local scholar. Your intelligence and literacy expanded greatly! (Success Rate: ${chance}%)`, success: true };
    } else {
      player.intelligence = clamp(player.intelligence + 2); // Tiny boost from minor learnings
      return { outcome: `You studied under a local scholar, but struggled with the high vocabulary and calligraphy. Your scrolls went to waste, although you learned a tiny bit. (Success Rate: ${chance}%)`, success: false };
    }
  }

  if (type === 'academy') {
    if (player.money < 80) return { outcome: 'Enrolling in the Grand Academy costs 80 gold coins.', success: false };
    if (player.intelligence < 45) return { outcome: 'You lack the intellect to grasp High Academy lectures (Requires 45 Int).', success: false };
    player.money -= 80;
    
    if (Math.random() * 100 < chance) {
      player.intelligence = clamp(player.intelligence + 18);
      player.education = 'Academy';
      player.reputation = clamp(player.reputation + 10);
      return { outcome: `You attended prestigious lectures on logic, history, and commerce at the Grand Academy! You are now a certified Academy Graduate. (Success Rate: ${chance}%)`, success: true };
    } else {
      player.intelligence = clamp(player.intelligence + 3); // minor boost
      return { outcome: `You struggled to keep up with the rigorous lectures on history and philosophy, failing your midterms. You were dismissed from the Academy, losing your gold tuition! (Success Rate: ${chance}%)`, success: false };
    }
  }

  if (type === 'magic') {
    if (player.money < 120) return { outcome: 'The Mage Guild tuition fee is 120 gold coins.', success: false };
    if (player.mana < 15) return { outcome: 'You have insufficient magical sparks in your blood to evoke arcane spells (Requires 15 Mana).', success: false };
    player.money -= 120;
    
    if (Math.random() * 100 < chance) {
      player.mana = clamp(player.mana + 20);
      player.intelligence = clamp(player.intelligence + 10);
      player.education = 'Mage Guild';
      return { outcome: `You spent sleepless nights chanting levitation and transmutation cantrips at the Mage Guild! You graduate as an Adept Sorcerer. (Success Rate: ${chance}%)`, success: true };
    } else {
      player.mana = clamp(player.mana + 3); // minor spark
      return { outcome: `The high-tier sorcery was too overwhelming. You miscast a summoning rune and singed your eyebrows, failing your initiations and losing your gold! (Success Rate: ${chance}%)`, success: false };
    }
  }

  return { outcome: 'Invalid study path', success: false };
}

// Persist state in localStorage
export function saveGame(state: GameState): void {
  try {
    localStorage.setItem('infinite_life_sim_save', JSON.stringify(state));
  } catch (e) {
    console.error('Error saving game state:', e);
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem('infinite_life_sim_save');
    if (raw) {
      return JSON.parse(raw) as GameState;
    }
  } catch (e) {
    console.error('Error loading game state:', e);
  }
  return null;
}

export function hasSavedGame(): boolean {
  return localStorage.getItem('infinite_life_sim_save') !== null;
}

export function deleteSavedGame(): void {
  localStorage.removeItem('infinite_life_sim_save');
}
