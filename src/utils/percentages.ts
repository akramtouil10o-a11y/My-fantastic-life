import { Character, EducationLevel, GameState } from '../types';

/**
 * Calculates the success percentage for applying to a specific career.
 * Better stats, higher education, and suitable backgrounds increase chances.
 */
export function getJobApplySuccessChance(player: Character, careerName: string, currentAge: number): number {
  if (currentAge < 14) return 0; // Children under 14 cannot work
  
  let baseChance = 75; // Baseline chance for easy labor

  // Adjust base chance based on career type & requirements
  switch (careerName) {
    case 'Peasant Farmer':
      baseChance = 95; // Peasant work is highly accessible
      if (player.isNoble) baseChance -= 30; // Nobles are clumsy at manual farming!
      break;
    case 'Apprentice Miner':
      baseChance = 60 + Math.floor((player.strength - 40) * 1.0);
      break;
    case 'Apprentice Scribe':
      baseChance = 55 + Math.floor((player.intelligence - 45) * 1.2);
      break;
    case 'Mage Apprentice':
      baseChance = 40 + Math.floor((player.mana - 30) * 1.5) + Math.floor((player.intelligence - 45) * 0.5);
      break;
    case 'Town Guard':
      baseChance = 60 + Math.floor((player.strength - 45) * 1.5);
      break;
    case 'Squire':
      baseChance = 45 + Math.floor((player.strength - 50) * 1.0) + Math.floor((player.charisma - 40) * 1.0);
      if (player.isNoble) baseChance += 25; // Nobility favors squires!
      break;
    case 'Merchant Apprentice':
      baseChance = 65 + Math.floor((player.charisma - 45) * 1.5);
      if (player.isNoble) baseChance += 10;
      break;
    case 'Smuggler':
      baseChance = 50 + Math.floor((player.charisma - 40) * 1.0) + Math.floor((player.strength - 35) * 0.8);
      // High reputation makes you look too clean/suspicious for a smuggler!
      if (player.reputation > 60) {
        baseChance -= Math.floor((player.reputation - 60) * 0.8);
      }
      break;
    case 'Alchemist Assistant':
      baseChance = 55 + Math.floor((player.intelligence - 50) * 1.5);
      break;
    default:
      baseChance = 70;
  }

  // Education level modifiers
  if (player.education === 'Grand University') baseChance += 30;
  else if (player.education === 'Academy') baseChance += 15;
  else if (player.education === 'Mage Guild' && ['Mage Apprentice', 'Alchemist Assistant'].includes(careerName)) baseChance += 25;

  // Age modifiers (too old or too young have slight penalties)
  if (currentAge < 18) baseChance -= 15; // Minors face minor friction
  else if (currentAge > 70) baseChance -= 25; // Elderly have physical limits

  return Math.min(100, Math.max(5, baseChance));
}

/**
 * Calculates success percentage for studying high-tier disciplines.
 */
export function getStudySuccessChance(player: Character, type: 'basic' | 'academy' | 'magic', currentAge: number): number {
  if (type === 'basic') {
    const base = 85 + Math.floor(player.intelligence * 0.25);
    const ageFactor = currentAge < 5 ? -40 : currentAge < 10 ? -10 : currentAge > 75 ? -15 : 0;
    return Math.min(100, Math.max(10, base + ageFactor));
  }
  
  if (type === 'academy') {
    if (currentAge < 14) return 0; // Too young for advanced college/academy
    const base = 50 + Math.floor((player.intelligence - 45) * 1.2) + Math.floor(player.charisma * 0.1);
    const ageFactor = currentAge < 18 ? -15 : currentAge > 70 ? -20 : 0;
    return Math.min(98, Math.max(5, base + ageFactor));
  }
  
  if (type === 'magic') {
    if (currentAge < 14) return 0; // Too young for dangerous magic guild rites
    const base = 40 + Math.floor((player.mana - 15) * 1.5) + Math.floor((player.intelligence - 30) * 0.5);
    const ageFactor = currentAge < 18 ? -20 : currentAge > 70 ? -25 : 0;
    return Math.min(95, Math.max(5, base + ageFactor));
  }

  return 100;
}

/**
 * Calculates success chance for seeking romance at festivals.
 */
export function getRomanceSuccessChance(player: Character, currentAge: number): number {
  if (currentAge < 16) return 0; // Too young for romance
  
  const base = 35 + Math.floor(player.charisma * 0.3) + Math.floor(player.fame * 0.2);
  const ageFactor = currentAge > 70 ? -15 : currentAge > 50 ? -5 : 0;
  
  return Math.min(90, Math.max(10, base + ageFactor));
}

/**
 * Calculates the chance of marriage proposal being accepted.
 */
export function getMarriageSuccessChance(player: Character, partnerRelationStrength: number, currentAge: number): number {
  if (currentAge < 18) return 0; // Cannot marry under 18
  
  // Base chance is heavily tied to relationship strength
  let baseChance = partnerRelationStrength - 10;
  
  // High charisma and extra money make proposal highly appealing
  baseChance += Math.floor(player.charisma * 0.2);
  
  // Extra gold beyond requirements acts as a sweet dowry/status booster
  if (player.money > 100) {
    const surplusGold = player.money - 100;
    baseChance += Math.min(15, Math.floor(surplusGold * 0.05));
  }
  
  if (player.isNoble) baseChance += 10; // Nobility is prestigious

  return Math.min(100, Math.max(5, baseChance));
}

/**
 * Calculates the dynamic fertility (try-for-baby success rate) based on player & partner age.
 */
export function getBabySuccessChance(player: Character, partnerAge: number | null, currentAge: number): number {
  if (currentAge < 18) return 0; // Too young for children
  
  // Base fertility depends on age (using female biological clock curve as primary factor)
  let ageToCheck = currentAge;
  if (player.gender === 'female') {
    ageToCheck = currentAge;
  } else if (partnerAge !== null) {
    ageToCheck = partnerAge; // If male, check spouse's age
  }

  if (ageToCheck > 50) return 0; // Infertility past 50
  
  let baseChance = 0;
  if (ageToCheck >= 18 && ageToCheck <= 25) {
    baseChance = 75;
  } else if (ageToCheck > 25 && ageToCheck <= 35) {
    baseChance = 60;
  } else if (ageToCheck > 35 && ageToCheck <= 40) {
    baseChance = 40;
  } else if (ageToCheck > 40 && ageToCheck <= 45) {
    baseChance = 20;
  } else if (ageToCheck > 45 && ageToCheck <= 50) {
    baseChance = 8;
  }

  // Health and happiness play a role in physical wellbeing
  if (player.health < 40) baseChance -= 20;
  if (player.happiness < 45) baseChance -= 10;

  return Math.max(0, Math.min(85, baseChance));
}

/**
 * Calculates success rate for borrowing gold from family or friends.
 */
export function getAskMoneySuccessChance(player: Character, otherRelationStrength: number, otherMoney: number): number {
  if (otherMoney < 15) return 0; // They have no money to give
  if (otherRelationStrength < 40) return 0; // Not close enough

  let chance = otherRelationStrength - 15 + Math.floor(player.charisma * 0.25);
  
  // If they have tons of money, they are more generous
  if (otherMoney > 500) chance += 15;
  else if (otherMoney > 200) chance += 8;

  return Math.min(95, Math.max(5, chance));
}
