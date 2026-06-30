import { Gender, Race } from './types';

export const MALE_NAMES = [
  'Alistair', 'Beren', 'Caelen', 'Dorn', 'Eldar', 'Faramir', 'Gideon', 'Haldir', 'Ignis', 'Jorah',
  'Kael', 'Lucius', 'Merrick', 'Nesta', 'Orin', 'Peregrin', 'Quentin', 'Rowan', 'Sariel', 'Thorne',
  'Uther', 'Valen', 'Wyatt', 'Xan', 'Yvain', 'Zephyr', 'Bram', 'Dante', 'Garrick', 'Leopold',
  'Tavish', 'Keth', 'Gorgar', 'Grimm', 'Oakhaven', 'Thorgar', 'Fargrim', 'Barek', 'Karg', 'Zul'
];

export const FEMALE_NAMES = [
  'Aria', 'Beatrix', 'Celeste', 'Dahlia', 'Elysia', 'Fiona', 'Gwen', 'Hesper', 'Isla', 'Juno',
  'Kira', 'Lyra', 'Maeve', 'Nesta', 'Ophelia', 'Phyllis', 'Quinn', 'Rosalind', 'Seraphina', 'Talia',
  'Urielle', 'Valeria', 'Wren', 'Xenia', 'Yvaine', 'Zelda', 'Adelaide', 'Clara', 'Evadne', 'Maeve',
  'Sylvia', 'Tessa', 'Lirael', 'Freya', 'Sigrid', 'Elowen', 'Kallista', 'Lyanna', 'Yuna', 'Vesper'
];

export const SURNAMES = [
  'Stonebridge', 'Goldweaver', 'Stormborn', 'Ironfist', 'Shadowweaver', 'Oakheart', 'Silverwood', 'Brightflame', 'Crowley', 'Hawthorne',
  'Dreadwood', 'Frostborn', 'Starwatcher', 'Wyvernslayer', 'Blackwood', 'Ravenwing', 'Underhill', 'Kingsley', 'Hallowell', 'Moonbrook',
  'Ashford', 'Drakeslayer', 'Runeweaver', 'Gloombreaker', 'Lightshield', 'Earthshaker', 'Seaspray', 'Summerisle', 'Wintercrest', 'Swiftfoot'
];

export const CITIES = [
  'High Citadel', 'Riverbend', 'Oakhaven', 'Irondeep', 'Silverport', 'Shadowglen', 'Winterhold', 'Sunspire', 'Ashen Ridge', 'Mosswood',
  'Glimmerbrook', 'Runehaven', 'Duskwood', 'Goldfield', 'Windshear', 'Deepstone', 'Ravenbrook', 'Stormcrest', 'Emberfall', 'Whisperwind'
];

export const KINGDOMS_DATA = {
  'Kingdom of Eldoria': {
    name: 'Kingdom of Eldoria',
    capital: 'High Citadel',
    ruler: 'King Alden IV',
    description: 'A fertile land of noble knights, rolling green plains, and massive stone castles governed by ancient honor codes.',
    specialty: 'Chivalry & Cavalry'
  },
  'Drakon Empire': {
    name: 'Drakon Empire',
    capital: 'Emberfall',
    ruler: 'Emperor Valerius Rex',
    description: 'A rough mountainous dominion populated by warriors, blacksmiths, and dragon-tamers who value strength above all.',
    specialty: 'Heavy Metallurgy & Fire'
  },
  'Sylphgard Realm': {
    name: 'Sylphgard Realm',
    capital: 'Mosswood',
    ruler: 'Queen Elara Whisperwind',
    description: 'An ancient, secretive forest realm wrapped in perpetual twilight where elves commune with nature druids and wild spirits.',
    specialty: 'Archery & Nature Magic'
  },
  'Understone Alliance': {
    name: 'Understone Alliance',
    capital: 'Irondeep',
    ruler: 'High Thane Borin Ironfist',
    description: 'Deep subterranean cavern halls spanning miles, where dwarves extract precious minerals, draft runes, and craft steam machinery.',
    specialty: 'Mining & Runesmithing'
  },
  'Obsidian Coalition': {
    name: 'Obsidian Coalition',
    capital: 'Ashen Ridge',
    ruler: 'Arch-Duke Malakor Vance',
    description: 'A harsh, arid volcanic wasteland ruled by calculating sorcerers, mercenaries, and outlaws seeking forbidden occult knowledge.',
    specialty: 'Pyromancy & Contracts'
  },
  'Whisper Isles': {
    name: 'Whisper Isles',
    capital: 'Silverport',
    ruler: 'Trade-Prince Milo Tealeaf',
    description: 'A peaceful archipelago of islands where halflings, humans, and sailors thrive on global maritime trade, shipwrighting, and culinary arts.',
    specialty: 'Navigation & Commerce'
  }
};

export function randomFirstName(gender: Gender, race?: Race): string {
  // Let's add race flavors to names if possible!
  if (race === 'Dwarf') {
    const dwarfNames = ['Borin', 'Gimli', 'Thorgar', 'Fargrim', 'Barek', 'Karg', 'Dwalin', 'Balin', 'Nori', 'Gloin', 'Helga', 'Dagna', 'Thora', 'Kari'];
    return dwarfNames[Math.floor(Math.random() * dwarfNames.length)];
  }
  if (race === 'Elf') {
    const elfNames = ['Legolas', 'Elrond', 'Sariel', 'Thranduil', 'Galadriel', 'Arwen', 'Celeborn', 'Eowyn', 'Lirael', 'Sariel', 'Sylas', 'Faelar'];
    return elfNames[Math.floor(Math.random() * elfNames.length)];
  }
  if (race === 'Tiefling') {
    const tieflingNames = ['Malakor', 'Lilith', 'Ignis', 'Vesper', 'Akasha', 'Dante', 'Melek', 'Kallista', 'Zahra', 'Cassia', 'Astaroth'];
    return tieflingNames[Math.floor(Math.random() * tieflingNames.length)];
  }
  if (race === 'Half-Orc') {
    const orcNames = ['Gorgar', 'Grimm', 'Grom', 'Garrosh', 'Thrall', 'Brakk', 'Urgog', 'Mogra', 'Azgash', 'Varg', 'Krog'];
    return orcNames[Math.floor(Math.random() * orcNames.length)];
  }
  if (race === 'Halfling') {
    const halflingNames = ['Pippin', 'Merry', 'Samwise', 'Bilbo', 'Frodo', 'Milo', 'Penny', 'Primrose', 'Rosie', 'Togo', 'Longo'];
    return halflingNames[Math.floor(Math.random() * halflingNames.length)];
  }

  const list = gender === 'male' ? MALE_NAMES : FEMALE_NAMES;
  return list[Math.floor(Math.random() * list.length)];
}

export function randomSurname(race?: Race): string {
  if (race === 'Dwarf') {
    const dwarfSurnames = ['Ironfist', 'Stonekeeper', 'Deepminer', 'Forgebreaker', 'Bronzeshield', 'Axebearer', 'Goldvein'];
    return dwarfSurnames[Math.floor(Math.random() * dwarfSurnames.length)];
  }
  if (race === 'Elf') {
    const elfSurnames = ['Silverwood', 'Starwatcher', 'Moonbrook', 'Windrunner', 'Leafblower', 'Spellweaver', 'Dawnwhisper'];
    return elfSurnames[Math.floor(Math.random() * elfSurnames.length)];
  }
  if (race === 'Halfling') {
    const halflingSurnames = ['Tealeaf', 'Underhill', 'Greenbottle', 'Goodbarrel', 'Swiftfoot', 'Hilltopple', 'Proudfoot'];
    return halflingSurnames[Math.floor(Math.random() * halflingSurnames.length)];
  }
  return SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
}

export function randomCity(): string {
  return CITIES[Math.floor(Math.random() * CITIES.length)];
}

export function randomKingdomName(): string {
  const keys = Object.keys(KINGDOMS_DATA);
  return keys[Math.floor(Math.random() * keys.length)];
}

export const WORLD_NEWS_TEMPLATES = [
  'Tensions rise between the Drakon Empire and Kingdom of Eldoria over border mine claims.',
  'A rare astronomical eclipse causes magic ley lines to surge across Sylphgard.',
  'High Thane Borin of the Understone Alliance announces the discovery of a massive mithril vein.',
  'Pirate fleets from the Whispering Sea raid outlying shores of the Whisper Isles.',
  'Arch-Duke Malakor of the Obsidian Coalition strikes a lucrative commercial pact with regional merchant guilds.',
  'A wandering ancient dragon was spotted roosting atop Mount Emberfall, causing volcanic smoke.',
  'Heavy harvest season yields abundance throughout the Kingdom of Eldoria; cereal prices plummet.',
  'An outbreak of Mana Fever strikes a wizard Academy, causing floating bubbles and temporary levitation.',
  'Diplomatic emissaries convene in Silverport to negotiate a grand trans-continental trade treaty.',
  'Unusual fairy rings sprout in Sylphgard forest, warning of mischievous sprites playing tricks.',
  'A mysterious wizard tower appears overnight on a hill near Oakhaven, sparking curiosity.',
  'Dwarf engineers from Irondeep reveal a revolutionary coal-powered steam drill.',
  'Half-Orc chieftains host a legendary Great Brawl; champions gather from across the realms.',
  'A mystical white stag was sighted in the woodlands of Eldoria, believed to bring seven years of luck.',
  'An inflation wave hits the Obsidian Coalition as potion ingredients double in cost.',
  'Swarms of shadow bats migrate south, leaving minor crop damage in dusk-bound valleys.'
];

export function randomWorldNews(): string {
  return WORLD_NEWS_TEMPLATES[Math.floor(Math.random() * WORLD_NEWS_TEMPLATES.length)];
}
