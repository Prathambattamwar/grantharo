export type DictionaryEntry = {
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  definition: string;
  synonyms: string[];
  antonyms: string[];
  origin?: string;
  source: 'offline' | 'wiktionary';
};

const OFFLINE_DICTIONARY: Record<string, DictionaryEntry> = {
  abate: {
    word: 'abate',
    phonetic: '/əˈbeɪt/',
    partOfSpeech: 'verb',
    definition: 'To become less intense or widespread; to diminish in degree or intensity.',
    synonyms: ['decrease', 'diminish', 'decline', 'subside'],
    antonyms: ['increase', 'intensify', 'escalate'],
    origin: 'Middle English, from Old French abattre "to beat down"',
    source: 'offline',
  },
  benevolent: {
    word: 'benevolent',
    phonetic: '/bəˈnɛvələnt/',
    partOfSpeech: 'adjective',
    definition: 'Well-meaning and kindly; inclined to do good.',
    synonyms: ['kind', 'compassionate', 'charitable', 'generous'],
    antonyms: ['malevolent', 'cruel', 'unkind'],
    origin: 'Latin benevolens, from bene "well" + velle "to wish"',
    source: 'offline',
  },
  curious: {
    word: 'curious',
    phonetic: '/ˈkjʊəriəs/',
    partOfSpeech: 'adjective',
    definition: 'Eager to know or learn something; inquisitive.',
    synonyms: ['inquisitive', 'interested', 'prying', 'eager'],
    antonyms: ['indifferent', 'uninterested', 'incurious'],
    origin: 'Middle English, from Old French curieux, from Latin curiosus "careful, inquisitive"',
    source: 'offline',
  },
  ephemeral: {
    word: 'ephemeral',
    phonetic: '/ɪˈfɛm(ə)rəl/',
    partOfSpeech: 'adjective',
    definition: 'Lasting for a very short time; transitory.',
    synonyms: ['short-lived', 'transient', 'fleeting', 'momentary'],
    antonyms: ['lasting', 'permanent', 'enduring'],
    origin: 'Greek ephēmeros, from epi "for a day" + hēmera "day"',
    source: 'offline',
  },
  fortitude: {
    word: 'fortitude',
    phonetic: '/ˈfɔːtɪtjuːd/',
    partOfSpeech: 'noun',
    definition: 'Courage in pain or adversity; mental strength.',
    synonyms: ['courage', 'bravery', 'resilience', 'strength'],
    antonyms: ['cowardice', 'timidity', 'weakness'],
    origin: 'Latin fortitudo, from fortis "strong"',
    source: 'offline',
  },
  gregarious: {
    word: 'gregarious',
    phonetic: '/ɡrɪˈɡɛəriəs/',
    partOfSpeech: 'adjective',
    definition: 'Fond of company; sociable; (of animals) living in flocks or herds.',
    synonyms: ['sociable', 'outgoing', 'communal', 'extroverted'],
    antonyms: ['unsociable', 'solitary', 'withdrawn'],
    origin: 'Latin gregarius, from grex "herd, flock"',
    source: 'offline',
  },
  idiosyncrasy: {
    word: 'idiosyncrasy',
    phonetic: '/ˌɪdɪəʊˈsɪŋkrəsi/',
    partOfSpeech: 'noun',
    definition: 'A mode of behavior or way of thought peculiar to an individual.',
    synonyms: ['quirk', 'mannerism', 'peculiarity', 'trait'],
    antonyms: ['normality', 'conformity'],
    origin: 'Greek idiosunkrasia, from idios "personal" + synkrasis "temperament"',
    source: 'offline',
  },
  juxtapose: {
    word: 'juxtapose',
    phonetic: '/ˌdʒʌkstəˈpəʊz/',
    partOfSpeech: 'verb',
    definition: 'Place or deal with close together for contrasting effect.',
    synonyms: ['adjacent', 'pair', 'place side by side'],
    antonyms: ['separate', 'divide'],
    origin: 'French juxtaposer, from Latin juxta "near" + French poser "to place"',
    source: 'offline',
  },
  keen: {
    word: 'keen',
    phonetic: '/kiːn/',
    partOfSpeech: 'adjective',
    definition: 'Having or showing eagerness or enthusiasm; sharp in intellect.',
    synonyms: ['eager', 'enthusiastic', 'sharp', 'ardent'],
    antonyms: ['unenthusiastic', 'apathetic', 'dull'],
    origin: 'Old English cene "bold, brave, clever"',
    source: 'offline',
  },
  luminous: {
    word: 'luminous',
    phonetic: '/ˈluːmɪnəs/',
    partOfSpeech: 'adjective',
    definition: 'Full of or shedding light; bright and shining.',
    synonyms: ['bright', 'radiant', 'shining', 'glowing'],
    antonyms: ['dim', 'dark', 'dull'],
    origin: 'Latin luminosus, from lumen "light"',
    source: 'offline',
  },
  meticulous: {
    word: 'meticulous',
    phonetic: '/məˈtɪkjʊləs/',
    partOfSpeech: 'adjective',
    definition: 'Showing great attention to detail; very careful and precise.',
    synonyms: ['precise', 'painstaking', 'thorough', 'exacting'],
    antonyms: ['careless', 'sloppy', 'negligent'],
    origin: 'Latin meticulosus "fearful, timid", from metus "fear"',
    source: 'offline',
  },
  novice: {
    word: 'novice',
    phonetic: '/ˈnɒvɪs/',
    partOfSpeech: 'noun',
    definition: 'A person new to and inexperienced in a job or situation.',
    synonyms: ['beginner', 'neophyte', 'apprentice', 'rookie'],
    antonyms: ['expert', 'veteran', 'professional'],
    origin: 'Old French, from Latin novicius "newly planted, inexperienced"',
    source: 'offline',
  },
  onerous: {
    word: 'onerous',
    phonetic: '/ˈɒnərəs/',
    partOfSpeech: 'adjective',
    definition: 'Involving a great deal of effort, trouble, or difficulty; burdensome.',
    synonyms: ['burdensome', 'arduous', 'demanding', 'troublesome'],
    antonyms: ['easy', 'effortless', 'light'],
    origin: 'Latin onerosus, from onus "burden"',
    source: 'offline',
  },
  panoramic: {
    word: 'panoramic',
    phonetic: '/ˌpanəˈræmɪk/',
    partOfSpeech: 'adjective',
    definition: 'With a wide view surrounding the observer; comprehensive in scope.',
    synonyms: ['wide', 'broad', 'comprehensive', 'expansive'],
    antonyms: ['limited', 'narrow'],
    origin: 'From panorama, Greek pan "all" + horama "view"',
    source: 'offline',
  },
  quintessential: {
    word: 'quintessential',
    phonetic: '/ˌkwɪntɪˈsɛnʃəl/',
    partOfSpeech: 'adjective',
    definition: 'Representing the most perfect or typical example of a quality or class.',
    synonyms: ['typical', 'archetypal', 'classic', 'ultimate'],
    antonyms: ['atypical', 'unrepresentative'],
    origin: 'Latin quinta essentia "fifth essence"',
    source: 'offline',
  },
  resilient: {
    word: 'resilient',
    phonetic: '/rɪˈzɪliənt/',
    partOfSpeech: 'adjective',
    definition: 'Able to withstand or recover quickly from difficulty; tough.',
    synonyms: ['flexible', 'tough', 'elastic', 'buoyant'],
    antonyms: ['fragile', 'brittle', 'weak'],
    origin: 'Latin resilire "to leap back", from re- "back" + salire "to leap"',
    source: 'offline',
  },
  serendipity: {
    word: 'serendipity',
    phonetic: '/ˌsɛrənˈdɪpɪti/',
    partOfSpeech: 'noun',
    definition: 'The occurrence and development of events by chance in a happy or beneficial way.',
    synonyms: ['chance', 'luck', 'fortune', 'fluke'],
    antonyms: ['misfortune', 'mischance'],
    origin: 'Coined by Horace Walpole from The Three Princes of Serendip',
    source: 'offline',
  },
  tenacious: {
    word: 'tenacious',
    phonetic: '/tɪˈneɪʃəs/',
    partOfSpeech: 'adjective',
    definition: 'Tending to keep a firm hold of something; clinging or adhering closely.',
    synonyms: ['persistent', 'firm', 'adamant', 'stubborn'],
    antonyms: ['yielding', 'loose', 'slack'],
    origin: 'Latin tenax, from tenere "to hold"',
    source: 'offline',
  },
  ubiquitous: {
    word: 'ubiquitous',
    phonetic: '/juːˈbɪkwɪtəs/',
    partOfSpeech: 'adjective',
    definition: 'Present, appearing, or found everywhere.',
    synonyms: ['omnipresent', 'universal', 'ever-present', 'widespread'],
    antonyms: ['rare', 'scarce'],
    origin: 'Latin ubique "everywhere"',
    source: 'offline',
  },
  veneer: {
    word: 'veneer',
    phonetic: '/vəˈnɪə/',
    partOfSpeech: 'noun',
    definition: 'A thin decorative covering of fine wood applied to coarser wood; a showy but superficial appearance.',
    synonyms: ['facade', 'surface', 'coating', 'guise'],
    antonyms: ['substance', 'depth'],
    origin: 'German Furnier, from French fournir "to furnish"',
    source: 'offline',
  },
  whimsical: {
    word: 'whimsical',
    phonetic: '/ˈwɪmzɪkəl/',
    partOfSpeech: 'adjective',
    definition: 'Playfully quaint or fanciful, especially in an appealing and amusing way.',
    synonyms: ['fanciful', 'capricious', 'fantastical', 'quirky'],
    antonyms: ['serious', 'sober', 'practical'],
    origin: 'From whim, alteration of whim-wham',
    source: 'offline',
  },
  xenial: {
    word: 'xenial',
    phonetic: '/ˈziːniəl/',
    partOfSpeech: 'adjective',
    definition: 'Relating to hospitality or relations between host and guest, especially among the ancient Greeks.',
    synonyms: ['hospitable', 'welcoming'],
    antonyms: ['inhospitable'],
    origin: 'Greek xenia "guest-friendship", from xenos "stranger, guest"',
    source: 'offline',
  },
  yearn: {
    word: 'yearn',
    phonetic: '/jɜːn/',
    partOfSpeech: 'verb',
    definition: 'Have an intense feeling of longing for something, typically something lost or separated from.',
    synonyms: ['long', 'ache', 'pine', 'hunger'],
    antonyms: ['dislike', 'loathe'],
    origin: 'Old English giernan "to strive, desire"',
    source: 'offline',
  },
  zephyr: {
    word: 'zephyr',
    phonetic: '/ˈzɛfə/',
    partOfSpeech: 'noun',
    definition: 'A gentle, mild breeze.',
    synonyms: ['breeze', 'wind', 'gentle wind'],
    antonyms: ['gale', 'storm'],
    origin: 'Greek zephyros "west wind"',
    source: 'offline',
  },
};

let offlineCache: Promise<Map<string, DictionaryEntry>> | null = null;

/** Load the small built-in offline word map. Resolves once and caches. */
export async function loadOfflineDictionary(): Promise<Map<string, DictionaryEntry>> {
  if (!offlineCache) {
    offlineCache = (async () => {
      const map = new Map<string, DictionaryEntry>();
      for (const [key, entry] of Object.entries(OFFLINE_DICTIONARY)) {
        map.set(key.toLowerCase(), entry);
      }
      return map;
    })();
  }
  return offlineCache;
}

const POS_RE = /^(noun|verb|adjective|adverb|pronoun|preposition|conjunction|interjection|article|determiner|numeral)\b/i;

function parseWiktionaryExtract(word: string, text: string): DictionaryEntry {
  const paras = text.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);

  let partOfSpeech: string | undefined;
  let defStart = 0;
  for (let i = 0; i < paras.length; i++) {
    if (POS_RE.test(paras[i])) {
      partOfSpeech = paras[i].replace(/\s*\(.*\)/, '').replace(/\.$/, '');
      defStart = i + 1;
      break;
    }
  }

  let definition = paras.slice(defStart).join(' ').replace(/^\d+\.\s*/, '').trim();
  const phoneticMatch = text.match(/\/(?<ipa>[^\/]{2,60})\//);
  const phonetic = phoneticMatch ? phoneticMatch.groups?.ipa : undefined;

  definition = definition.slice(0, 600);
  if (!definition) {
    definition = `No definition found for "${word}" on Wiktionary.`;
  }

  return {
    word,
    phonetic,
    partOfSpeech,
    definition,
    synonyms: [],
    antonyms: [],
    source: 'wiktionary',
  };
}

/** Fetch a definition for a word from Wiktionary's public API. */
export async function fetchWiktionary(word: string): Promise<DictionaryEntry | null> {
  const title = encodeURIComponent(word.trim());
  const url = `https://en.wiktionary.org/w/api.php?action=query&prop=extracts&explaintext=1&exlimit=1&titles=${title}&format=json&origin=*`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    const pages = json?.query?.pages;
    if (!pages || typeof pages !== 'object') return null;
    const page = Object.values(pages)[0] as { missing?: boolean; extract?: string } | undefined;
    if (!page || page.missing || !page.extract) return null;
    return parseWiktionaryExtract(word, page.extract);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Define a word: offline dictionary first, Wiktionary fallback by default.
 * Pass provider = 'wiktionary' to try Wiktionary first, then offline.
 */
export async function defineWord(
  word: string,
  provider: 'offline' | 'wiktionary' = 'offline',
): Promise<DictionaryEntry | null> {
  const clean = word.trim();
  if (!clean) return null;

  const tryWiktionary = async (): Promise<DictionaryEntry | null> => {
    try {
      return await fetchWiktionary(clean);
    } catch {
      return null;
    }
  };

  if (provider === 'wiktionary') {
    const fromWeb = await tryWiktionary();
    if (fromWeb) return fromWeb;
  }

  const dict = await loadOfflineDictionary();
  const entry =
    dict.get(clean.toLowerCase()) ??
    dict.get(clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase());
  if (entry) return entry;

  if (provider !== 'wiktionary') {
    return tryWiktionary();
  }

  return null;
}
