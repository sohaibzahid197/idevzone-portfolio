/**
 * The ready answers behind the contact chat. No AI and no server: it looks for
 * known words, and says so when it finds none. Edit the wording here.
 */

import { liveAppCount, projects } from '@/lib/data';
import type { Project } from '@/types';

export interface Reply {
  text: string;
  /** Added when the visitor is just asking around, left out in the middle of the five questions. */
  tail?: string;
  apps?: Project[];
  /** Buttons to show next. Each one is sent as if the visitor typed it. */
  choices: string[];
  /** Only Sohaib can answer this one, so offer to pass it on. */
  forSohaib?: boolean;
  /** Clearly a question or small talk, never an answer to one of the five questions. */
  aside?: boolean;
  /** Starts the five questions, with what is already known filled in. */
  begin?: { kind?: string; idea?: string };
}

export const SEND_IT = 'Send my question';
const LIKE = 'Something like ';
const START = 'Start a project';
export const homeChoices = ['See your apps', START, 'Fix my app', 'How do you work?'];

/** "MiRiver" from "MiRiver: Live Traffic & Community". */
export const shortName = (project: Project) => project.title.split(':')[0];

/** Words that point to each app, besides its name. */
const appWords: Record<string, string> = {
  biteset: 'meal|food|diet|nutrition|recipe|grocery|groceries|macro|calorie|health|dashboard',
  santadrop: 'santa|secret santa|gift|christmas|wishlist|party|qr',
  miriver: 'map|traffic|location|gps|community|real time|realtime|social|road|admin panel|dashboard',
  inobill: 'invoice|invoicing|receipt|bill|billing|estimate|business|pdf|finance',
  pastlight: 'photo|picture|image|restore|restoration|ai',
  digitalzikr: 'zikr|dhikr|tasbeeh|tasbih|islam|islamic|muslim|prayer|salah|ramadan|counter|widget',
  pethealth: 'pet|dog|cat|vet|vaccine|vaccination|reminder',
  stepura: 'step|walk|walking|fitness|steps counter|step counter|health',
  timberlens: 'wood|furniture|timber|camera|ai',
  halallenz: 'halal|haram|ingredient|barcode|scan|scanner|scanning|food|ai',
};

const appPatterns = projects.map((project) => ({
  project,
  name: shortName(project).toLowerCase(),
  words: new RegExp(`\\b(${appWords[project.id] ?? project.id})(s|es)?\\b`),
}));

function findApps(text: string): Project[] {
  const named = appPatterns.filter(({ name }) => text.replace(/ /g, '').includes(name));
  const found = named.length > 0 ? named : appPatterns.filter(({ words }) => words.test(text));
  return found.slice(0, 3).map(({ project }) => project);
}

const small: { test: RegExp; text: string; tail: string }[] = [
  {
    test: /^((hi|hello|hey|salam) )?(sohaib )?(how are (you|u)|how r (you|u)|hows it going|how is it going|whats up|sup)( (doing|today|sohaib|bro|sir))*$/,
    text: 'I’m good, thanks!',
    tail: 'What are you building?',
  },
  {
    test: /^(hi+|hello+|hey+|salam|سلام|aoa|ass?alam ?o? ?(u )?alai?kum|good (morning|afternoon|evening))( (there|sohaib|bro|sir))*$/,
    text: 'Hi!',
    tail: 'How can I help?',
  },
  {
    test: /^(ok |okay |great )?(thanks|thank you|thank u|thx)( (so much|very much|a lot|sohaib|bro|sir))*$/,
    text: 'You’re welcome!',
    tail: 'Anything else I can help with?',
  },
  { test: /^(ok )?(bye|goodbye|good bye|see you)( (sohaib|bro))*$/, text: 'Bye, and thanks for stopping by!', tail: 'I’m here if you need anything.' },
];

const facts: { test: RegExp; text: string; tail?: string; choices?: string[]; forSohaib?: boolean }[] = [
  {
    test: /\b(prices?|pricing|costs?|charge|rates?|budget|how much|quote|expensive|cheap)\b/,
    text: 'The price depends on what the app needs, so I’d rather answer that myself.',
    forSohaib: true,
  },
  {
    test: /\b(how long|timeline|time ?frame|how (fast|quick|quickly|soon)|how many (days|weeks|months)|deadline)\b/,
    text: 'That depends on what the app needs, so I’d rather answer that myself.',
    forSohaib: true,
  },
  {
    test: /\b(support|maintenance|maintain|after (the )?launch|updates?|warranty|guarantee|refund)\b/,
    text: 'I’d rather answer that one myself.',
    forSohaib: true,
  },
  {
    test: /\bwho (are|r) (you|u)\b|\bwho is (this|sohaib)\b|\bwhat do you do\b|\babout you\b/,
    text: 'I’m Sohaib. I design and build apps for iPhone and Android. These quick replies are automatic, and I answer messages myself.',
  },
  {
    test: /\b(are you|is this|am i talking to|talking to) .*\b(bot|robot|ai|real|human|person|automatic)\b|\bchat ?bot\b/,
    text: 'These quick answers are automatic. Anything you send me, I read and answer myself.',
  },
  {
    test: /\b(how do you work|how does it work|your process|what are the steps|how do we start|how does this work)\b/,
    text: 'Four steps:\n1. You tell me the idea.\n2. I design the screens, and you see them before I write the app.\n3. I build it.\n4. I take it through App Store and Google Play review.',
    choices: [START, 'See your apps'],
  },
  {
    test: /\b(publish|submit|submission|app ?store|play ?store|google play|store listing)\b/,
    text: 'Yes, I prepare the listing and take the app through App Store and Google Play review.',
    choices: [START, 'See your apps'],
  },
  {
    test: /\b(react native|flutter|swift|kotlin|tech|stack|technology|technologies|languages?|framework|firebase|backend|server|database|api)\b/,
    text: 'I mostly build with React Native and TypeScript, so one app works on iPhone and Android. For the server I use Node.js or Firebase.',
    choices: ['See your apps', START],
  },
  {
    test: /\b(iphone|ios|android|both platforms|cross platform)\b/,
    text: 'I build one app for iPhone and Android, plus the server if it needs one.',
    choices: ['See your apps', START],
  },
  {
    test: /\b(reviews?|ratings?|upwork|testimonials?|experience|trust|past clients)\b/,
    text: `I’m Top Rated on Upwork with a 5.0 score, and I have ${liveAppCount} live apps you can try.`,
    choices: ['See your apps', START],
  },
  {
    test: /\b(contact|whatsapp|email you|your (email|number|phone)|call you|talk to you|speak to you|reach you|hire you)\b/,
    text: 'Send me a message here and I reply within 24 hours, or ask me on WhatsApp.',
    forSohaib: true,
  },
];

/** Lower case words only, so "How Are You ?" and "how are you" are the same. */
function plain(text: string) {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const asksSomething = /^(how|what|whats|which|who|where|when|why|do|does|did|can|could|will|would|is|are|have|tell me|show me)\b/;

export type Key = 'kind' | 'idea' | 'start' | 'name' | 'email';

// Only about the visitor, so "it does not say anything" stays a description of a bug
const refusing =
  /^(no|nope|nah|no thanks|skip|pass|none|nothing|nobody|no one|why|secret|private|i wont|(i )?dont want( to)?)$|(\bi (dont|do not|wont|will not|never)|\bim not|\bi am not|^(dont|do not|wont|not)) (want to |wanna |like to |going to |gonna )?(tell|telling|say|saying|share|sharing|give|giving|answer)\b|\b(id|i|i would) (rather|prefer) not\b|^(rather|prefer) not\b|\bnone of your\b|\bnot your business\b|^(i have )?no (name|email)$|\bi (dont|do not) have (an? )?(name|email)\b|\bwhy do you (need|want|ask)\b/;

const notTelling: Record<Key, string> = {
  kind: 'No problem. Just pick the closest one.',
  idea: 'No problem. A few words are enough, so I know how to help.',
  start: 'No problem. A rough idea is fine, or pick “Just planning”.',
  name: 'No problem. A first name or nickname is fine.',
  email: 'No problem, but I need an email to write back to. You can also use WhatsApp instead.',
};

/** What to say when someone does not want to answer a question. */
export function refusal(key: Key, said: string): string | undefined {
  const text = plain(said);
  // A longer text can say "I don't want to share data" and still describe an app
  return text.split(' ').length <= 9 && refusing.test(text) ? notTelling[key] : undefined;
}

/** Keyboard mashing, only symbols, or the same letter over and over. */
function isNoise(said: string) {
  const words = plain(said).split(' ').filter(Boolean);
  return words.every(
    (word) =>
      /(.)\1{3,}/u.test(word) ||
      /asdf|sdfg|dfgh|fghj|ghjk|hjkl|qwer|wert[yz]|zxcv|xcvb/.test(word) ||
      /^[b-df-hj-np-tv-xz]{5,}$/.test(word)
  );
}

const isSmallTalk = (said: string) => small.some(({ test }) => test.test(plain(said)));
const isYesNo = (said: string) => /^(ok|okay|yes|yeah|yep|sure|cool|nice|great|good|test|testing)$/.test(plain(said));

/** Picks the real answer out of a sentence: "my name is Ali" is "Ali". */
export function tidy(key: Key, said: string): string {
  const text = plain(said);
  if (key === 'kind' && /^(i )?(dont know|do not know|not sure|no idea|idk|maybe)( yet)?$/.test(text)) return 'Not sure';
  if (key === 'start' && /^(asap|as soon as possible|right now|today|immediately)$/.test(text)) return 'Now';
  if (key === 'email') return said.match(/[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}/)?.[0].replace(/[.!?]+$/, '') ?? said;
  if (key === 'name') return said.replace(/^((hi|hello|hey)[,!. ]+)?((my |the )?name(['’]?s| is)|i am|i['’]?m|this is|it['’]?s|call me)\s+/i, '').replace(/[.!,]+$/, '') || said;
  return said;
}

const mailTypos: [RegExp, string][] = [
  [/@(gmial|gamil|gmal|gmai|gnail|gmaill|gmil)\.\w+$/i, '@gmail.com'],
  [/@(hotmial|hotmal|hotnail)\.\w+$/i, '@hotmail.com'],
  [/@(outlok|outloo|otlook)\.\w+$/i, '@outlook.com'],
  [/@(yaho|yahooo|yhoo)\.\w+$/i, '@yahoo.com'],
  [/\.(con|cmo|ocm|comm)$/i, '.com'],
];

/** What is wrong with an answer, or nothing when it can be used. */
export function problemWith(key: Key, said: string): string | undefined {
  const no = refusal(key, said);
  if (no) return no;
  const text = plain(said);
  const words = text.split(' ').length;
  const empty = isNoise(said) || isSmallTalk(said) || isYesNo(said);
  switch (key) {
    case 'kind':
      return said.length < 2 || empty || !/\p{L}/u.test(said) ? 'Pick one, or type what you need.' : undefined;
    case 'idea':
      if (empty || !/\p{L}/u.test(said)) return 'Please tell me a little about it in a few words.';
      return said.length < 10 ? 'A few more words, please.' : undefined;
    case 'start':
      return said.length < 2 || empty ? 'Pick one, or type a date.' : undefined;
    case 'name':
      if (said.includes('@')) return 'That looks like an email. What is your name?';
      if (said.length < 2 || empty || /\d/.test(said) || !/\p{L}{2}/u.test(said)) return 'Please enter your name.';
      return words > 6 || said.endsWith('?') ? 'Just your name, please.' : undefined;
    case 'email': {
      // The same rule as the API
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(said) || /\.\.|@[.-]|[.-]@|^\./.test(said)) return 'That email does not look right.';
      const typo = mailTypos.find(([test]) => test.test(said));
      return typo ? `Did you mean ${said.replace(typo[0], typo[1])}?` : undefined;
    }
  }
}

/** True for something said to the chat, not an answer to the open question. */
export function isAside(key: Key, said: string): boolean {
  if (refusal(key, said) || replyTo(said).aside) return true;
  const text = plain(said);
  if (!said.trim().endsWith('?') || said.length > 90) return false;
  // "Why is my app slow?" describes the problem; "What is your age?" does not
  return key === 'idea' || key === 'kind'
    ? /^(who|what|where|when|why|are you|do you|did you)\b/.test(text) && !/\bapps?\b/.test(text)
    : asksSomething.test(text);
}

export function replyTo(said: string): Reply {
  const text = plain(said);
  const words = text.split(' ').length;
  // Long messages describe a project, even when they contain a question
  const question = said.length <= 90 && (asksSomething.test(text) || words <= 4);
  // A bare word could also be an answer: "Price" is a surname too
  const asking = question && (asksSomething.test(text) || said.trim().endsWith('?'));
  /** What was typed, when it says enough to be the project details. */
  const idea = said.length >= 10 && !(asksSomething.test(text) && words <= 7) ? said : undefined;

  if (said.startsWith(LIKE)) return { text: '', choices: [], begin: { kind: said } };
  if (text === plain(START)) return { text: '', choices: [], begin: {} };
  if (/^(fix|repair) (my|our|an|the) app$/.test(text)) return { text: '', choices: [], begin: { kind: 'Fix my app' } };

  if (refusing.test(text) && words <= 9) return { text: 'No problem. What would you like to do?', choices: homeChoices };
  if (isNoise(said) || /^\d+$/.test(text.replace(/ /g, ''))) {
    return { text: 'I didn’t get that. Could you say it another way?', choices: homeChoices };
  }

  const talk = small.find(({ test }) => test.test(text));
  if (talk) return { text: talk.text, tail: talk.tail, choices: homeChoices, aside: true };

  if (/\b(see|show|view|list|which|what)\b.*\b(apps|work|portfolio|projects)\b|^(your |my )?(apps|portfolio|projects|work)$/.test(text) && question && findApps(text).length === 0 && !/\bhow\b/.test(text)) {
    return {
      text: `${liveAppCount} of my apps are live. Tap one to see it.`,
      apps: projects,
      choices: [START, 'How do you work?'],
      aside: asking,
    };
  }

  // Someone describing what they need: go straight to the five questions
  if (/\b(my|our|the|an?) .*\b(crash\w*|bugs?|broken|not working|doesnt work|rejected|errors?)\b|\bfix (my|our|an|the)\b/.test(text)) {
    return { text: '', choices: [], begin: { kind: 'Fix my app', idea } };
  }
  if (/\bredesign\b/.test(text)) return { text: '', choices: [], begin: { kind: 'Redesign', idea } };
  if (/\b(want|need|like|looking|trying|wanna|planning) (to (build|make|create|develop|launch)|(for )?(an?|some|my)( \w+){0,6} (app|application|website|game|developer))\b|\b(idea for|build me|make me)\b/.test(text) || (/\ban? (.* )?app\b/.test(text) && words >= (asksSomething.test(text) ? 12 : 5))) {
    // "I want to build an app" says nothing about the app yet
    return { text: '', choices: [], begin: { kind: 'New app', idea: /\ban app$/.test(text) ? undefined : idea } };
  }

  const fact = question ? facts.find(({ test }) => test.test(text)) : undefined;
  if (fact) {
    return {
      text: fact.text,
      tail: fact.forSohaib && !/WhatsApp/.test(fact.text) ? 'Send me your question, or ask on WhatsApp.' : undefined,
      choices: fact.choices ?? (fact.forSohaib ? [SEND_IT, 'See your apps'] : homeChoices),
      forSohaib: fact.forSohaib,
      aside: asking,
    };
  }

  const apps = findApps(text);
  if (apps.length > 0) {
    const [first] = apps;
    return {
      text: apps.length === 1 ? 'I built this one:' : 'I built these:',
      apps,
      choices: apps.length === 1 ? [`${LIKE}${shortName(first)}`, 'See your apps'] : [START, 'See your apps'],
      aside: /^(have you|did you|do you have|show me|which)\b/.test(text),
    };
  }

  if (/^(ok|okay|cool|nice|great|good|yes|yeah|yep|sure|test|testing|help|i need help|help me)$/.test(text)) {
    return { text: 'What would you like to do?', choices: homeChoices };
  }

  return {
    text: 'I don’t have a ready answer for that.',
    tail: 'Send it to me and I’ll reply myself, or ask on WhatsApp.',
    choices: [SEND_IT, 'See your apps'],
    forSohaib: true,
  };
}
