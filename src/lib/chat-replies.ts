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

  if (/^(ok|okay|cool|nice|great|good|yes|yeah|no|nope|help)$/.test(text)) {
    return { text: 'What would you like to do?', choices: homeChoices };
  }

  return {
    text: 'I don’t have a ready answer for that.',
    tail: 'Send it to me and I’ll reply myself, or ask on WhatsApp.',
    choices: [SEND_IT, 'See your apps'],
    forSohaib: true,
  };
}
