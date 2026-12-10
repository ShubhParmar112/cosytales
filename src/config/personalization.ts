/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  COSYTALES — PERSONALISATION
 *  Everything personal on the site lives in this one file.
 *  Edit the values below; you never need to touch a component.
 *
 *  Empty strings ("") are deliberate placeholders: the site already reads well
 *  without them, and fills them in wherever they appear once you add them.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** The day you first met. Format: YYYY-MM-DD (local time, midnight). */
export const FIRST_MET_DATE = '2017-11-01';

/** The day you fell for her. Format: YYYY-MM-DD (local time, midnight). */
export const LOVE_START_DATE = '2017-11-01';

export const people = {
  /** Her first name or a nickname. Leave "" to use "my favourite person". */
  herName: 'Mannat',
  /** Your name, used to sign the letter. Leave "" to sign it with his character name. */
  myName: 'Shubh',
  /** Her birthday as MM-DD (e.g. "03-14"), written in icing on the cake. Leave "" if you prefer not to show it. */
  herBirthday: '12-11',
  /** What she calls you / what you call her, shown on the gift tag. */
  giftTagFrom: 'From me, with all of it',
};

/** Shubh is you, Mannat is her. Rename them here if you like. */
export const characters = {
  him: { name: 'Shubh' },
  her: { name: 'Mannat' },
  /** Click Shubh this many times to reveal the hidden note. */
  secretClicks: 5,
  /** What Shubh says in a little bubble when they hug. Leave "" for no bubble. */
  hugLine: 'I Love You Baby❤️',
  /** Shubh whispers this once they have met, until she finds the note. Leave "" to keep it a true secret. */
  secretHint: 'Psst. Tap me five times.',
  secretMessage:
    'Psst. You found the secret. Shubh wants you to know he checks his phone for your messages far more often than he admits.',
};

// ─────────────────────────────────────────────────────────────────────────────
//  Opening & hero
// ─────────────────────────────────────────────────────────────────────────────
export const opening = {
  headline: 'Hey, my favourite person.',
  message:
    "I couldn't be there to celebrate with you this time, so I made you a little world instead.",
  button: 'Open your little surprise',
  /** Shown above the button: the music starts when she taps it. */
  soundHint: "Turn your volume up first, and switch off silent mode. There's a little song waiting for you.",
};

export const hero = {
  title: 'Cosytales',
  tagline: 'A little world, made entirely of us.',
  intro:
    'This is Shubh, and this is Mannat. They start the day far apart. Keep scrolling, and help them find their way to each other.',
};

// ─────────────────────────────────────────────────────────────────────────────
//  Our story
// ─────────────────────────────────────────────────────────────────────────────
export const story = {
  heading: 'One day, two people, and a story that never really stopped.',
  beginningLabel: 'Our beginning.',
  counterNote:
    "That's how long you've been part of my story. And I wouldn't change a single thing.",
  /** {days} is counted live from LOVE_START_DATE. */
  loveLine: '{days} days, one feeling. And somehow, I still find new reasons to fall for you.',
  /**
   * Optional real milestones. Anniversaries are added automatically.
   * Add only things that really happened, e.g.
   *   { date: '2019-06-12', title: 'Our first trip', note: 'Goa, and too much ice cream.' },
   */
  milestones: [] as { date: string; title: string; note?: string }[],
};

// ─────────────────────────────────────────────────────────────────────────────
//  Photographs
//  Put your files in public/images/me/ and public/images/her/.
//  Any format works (jpg, webp, avif, png). Keep each under ~400 KB and around
//  1600px on the long side. If a file is missing, an empty frame shows instead.
//  REMEMBER: a GitHub Pages site is public. Only add photos you're both happy
//  for anyone with the link to see.
// ─────────────────────────────────────────────────────────────────────────────
export type Photo = {
  /** Path relative to the public/ folder. */
  src: string;
  /** Describes the photo for screen readers. */
  alt: string;
  /** Handwritten caption under the photo. */
  caption: string;
  /** Degrees of tilt on the scrapbook page. */
  tilt?: number;
  /** Which part stays in the frame when the photo is cropped, e.g. '42% 50%'. Full-screen always shows all of it. */
  focus?: string;
};

export const gallery = {
  heading: "A thousand pictures, and you're still my favourite view.",
  intro:
    "A little collection of two people who somehow became each other's favourite story.",
  me: {
    title: "That's me",
    caption: "The guy who's ridiculously lucky to have you.",
    photos: [
      { src: 'images/me/photo-1.jpg', alt: 'Me crouching down to stroke a ginger cat', caption: 'Exhibit A', tilt: -3 },
      { src: 'images/me/photo-2.jpg', alt: 'Me drinking from a can under blue neon lights', caption: 'Trying to look cool', tilt: 2 },
      { src: 'images/me/photo-3.jpg', alt: 'Me smiling and taking a photo of my reflection', caption: 'Thinking of you, probably', tilt: -1.5 },
      { src: 'images/me/photo-4.webp', alt: 'Me with a white hair clip on my head, giving two thumbs up', caption: 'Still lucky', tilt: 3 },
    ] as Photo[],
  },
  her: {
    title: "That's my favourite girl",
    caption: 'My favourite human, in every possible universe.',
    photos: [
      { src: 'images/her/photo-1.jpg', alt: 'Her in a black top with earphones in, smiling softly, hair blowing across her face', caption: 'That smile', tilt: -2, focus: '48% 50%' },
      { src: 'images/her/photo-2.jpg', alt: 'Her in glasses and a lilac top, pouting with her head tilted', caption: 'Prettiest in any frame', tilt: 2.5, focus: '50% 20%' },
      { src: 'images/her/photo-3.jpg', alt: 'Her in a blue embroidered kurta and silver earrings, pouting to the side', caption: 'Every universe, you', tilt: -1, focus: '42% 50%' },
      { src: 'images/her/photo-4.jpg', alt: 'A close-up of her blowing a kiss, wearing big silver earrings', caption: 'Mine to miss', tilt: 1.5, focus: '50% 20%' },
      { src: 'images/her/photo-5.jpg', alt: 'Her in a pink shirt in soft evening light, pouting at the camera', caption: 'Home looks like you', tilt: -2, focus: '50% 50%' },
    ] as Photo[],
  },
};

// ─────────────────────────────────────────────────────────────────────────────
//  Love in every language
// ─────────────────────────────────────────────────────────────────────────────
export const languages = {
  heading: 'Love in every language',
  finalMessage: 'Different languages. Different words. One feeling. Always you.',
};

// ─────────────────────────────────────────────────────────────────────────────
//  The letter
//  Each string is one paragraph. Keep the tone yours: edit freely.
// ─────────────────────────────────────────────────────────────────────────────
export const letter = {
  heading: 'A little something I wish I could tell you in person.',
  /** Used when people.herName is empty. */
  greetingFallback: 'Hey, my favourite girl,',
  paragraphs: [
    "I wish I could be there today. I wish I could see your smile, watch you cut your cake, annoy you just a little, hold your hand, and tell you in person how special you are.",
    "I can't be there this year. So I built you this instead: a small place to remind you that the distance has never once changed what you mean to me.",
    "You are one of the most beautiful things that has ever happened to my life. I hope you never doubt how special you are, how much you're appreciated, or how deeply you are loved.",
    "I love your little habits. I love your smile. I love the way you turn ordinary days into ones I want to remember, and all the tiny things that make you exactly who you are.",
    "If I had one birthday wish, I'd spend it on the biggest hug, long enough for you to feel every bit of how loved you are.",
    "Until I can give it to you in person, let this little corner of the internet be me holding your hand from miles away.",
    'Happy birthday, my love.',
    "I love you. More than these words, or any others, could ever explain.",
  ],
  signOff: 'Yours, always',
};

// ─────────────────────────────────────────────────────────────────────────────
//  Games
// ─────────────────────────────────────────────────────────────────────────────
export const catchTheHearts = {
  title: 'Catch the hearts',
  intro: 'Thirty seconds. Tap every heart you can. Gold ones count for three.',
  seconds: 30,
  /** {n} is replaced with her score. */
  result: 'You collected {n} hearts! But unfortunately for you, I have an unlimited supply.',
};

export type QuizQuestion = {
  /** Set to false to hide a question until you've filled it in. */
  enabled: boolean;
  question: string;
  options: string[];
  /** Index of the right option, or "any" when every answer is right. */
  correct: number | 'any';
  /** Shown after a right answer (or after any answer, when correct is "any"). */
  right: string;
  /** Shown after a wrong answer. */
  wrong: string;
};

export const quiz = {
  title: 'How well do you know us?',
  intro: 'A few questions. No pressure. (A little pressure.)',
  questions: [
    {
      enabled: true,
      question: 'Where does our story begin?',
      options: ['14 February 2018', '1 November 2017', '1 January 2018', '25 December 2017'],
      correct: 1,
      right: 'The first of November, 2017. The best day on the calendar.',
      wrong: 'Close, but no. It was the first of November, 2017.',
    },
    {
      enabled: true,
      question: 'Who is more dramatic?',
      options: ['Mannat, obviously', 'Shubh, obviously', 'Both of us, equally'],
      correct: 'any',
      right: "There's no wrong answer here. There's only the answer we'll argue about later.",
      wrong: '',
    },
    {
      enabled: true,
      question: 'Who misses the other person more?',
      options: ['Mannat', 'Shubh', "It's a tie"],
      correct: 1,
      right: "Correct. Shubh. It isn't even close.",
      wrong: "Sweet of you, but no. It's Shubh. Always Shubh.",
    },
    {
      enabled: true,
      question: 'How far would Shubh walk to reach Mannat?',
      options: ['To the end of the street', 'Across the city', 'However far it takes'],
      correct: 2,
      right: 'However far it takes. Scroll to the bottom if you need proof.',
      wrong: 'Further than that. However far it takes.',
    },
    // ── Fill these in with real answers, then set enabled: true ──
    {
      enabled: false,
      question: 'What is our favourite shared memory?',
      options: ['(real answer)', '(other option)', '(other option)'],
      correct: 0,
      right: '',
      wrong: '',
    },
    {
      enabled: false,
      question: 'What is one thing that always makes us smile?',
      options: ['(real answer)', '(other option)', '(other option)'],
      correct: 0,
      right: '',
      wrong: '',
    },
  ] as QuizQuestion[],
  /** Final result lines, chosen by how many she got right. */
  results: {
    perfect: 'Full marks. You know us by heart, which is exactly where you live.',
    good: 'Nearly perfect. We can study together. I volunteer as tutor.',
    low: "Fewer than expected, but don't worry. We have loads and loads of time for revision.",
  },
};

export const openWhen = {
  title: 'Open when…',
  intro: 'A few letters for the days I can’t be there. Open whichever one you need.',
  envelopes: [
    {
      label: 'Open when you miss me',
      message:
        "I miss you too. Right now, wherever I am, I'm probably thinking about you. Close your eyes for five seconds and imagine my hand in yours. That's not imagination, by the way. That's me, doing the same thing from wherever I am.",
    },
    {
      label: 'Open when you feel sad',
      message:
        "You don't have to be okay today. You don't have to explain it either. Call me, text me a single word, or just send a heart and I'll know. Whatever this is, you aren't carrying it alone.",
    },
    {
      label: 'Open when you need a smile',
      message:
        "You know that little smile you're trying to hide right now? That one. It's my favourite thing in the whole world. I hope today gives you a hundred small reasons to wear it. And if it runs out of them, call me. I'll happily be silly until it comes back.",
    },
    {
      label: "Open when you can't sleep",
      message:
        "Look for the moon tonight. It's the same one I have, so I've asked it to watch over you until I can. One day I'll be the one pulling the blanket over your shoulders, kissing your forehead and falling asleep with your hand in mine. Until then, come and find me in your dreams. Goodnight, my love.",
    },
    {
      label: 'Open when you need a reminder of how much I love you',
      message:
        "If I could live my whole life again, I'd change just one thing. I'd find you sooner, so I could love you longer. Since I can't, I'll take all the rest of it with you: every birthday, every boring or stressful day. Out of everyone in the whole world, it's you, Mannat. It will always be you.",
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
//  The gift
// ─────────────────────────────────────────────────────────────────────────────
export const gift = {
  heading: 'A little gift from me',
  intro: 'It isn’t much to look at from the outside. Go on, pull the ribbon.',
  revealTitle: 'A bouquet that never wilts',
  revealMessage:
    'Red roses, because they have been saying “I love you” for centuries, and I mean it every bit as much. And tucked underneath them, an IOU for one very long hug, to be redeemed in person, no expiry date.',
};

// ─────────────────────────────────────────────────────────────────────────────
//  The birthday cake
// ─────────────────────────────────────────────────────────────────────────────
export const cake = {
  heading: 'Make a wish',
  intro:
    'Close your eyes, make a wish, then blow out the candles. Tap them one by one, or let me borrow your microphone and really blow.',
  /** How many candles sit on the cake. */
  candles: 5,
  micButton: 'Blow into the microphone',
  micListening: 'Listening. Take a big breath and blow.',
  micDenied: 'No microphone? No problem. Just tap the candles.',
  allButton: 'Blow them all out',
  /** {name} becomes her name (or is dropped if people.herName is empty). */
  wished: 'Wish made. I hope every single bit of it comes true, {name}.',
  again: 'Light them again',
};

// ─────────────────────────────────────────────────────────────────────────────
//  The finale
// ─────────────────────────────────────────────────────────────────────────────
export const finale = {
  meetMessage:
    'See? No matter how far apart we start, I will always find my way back to you.',
  untilMessage: 'Until I can hold you again, this little world will always be here for you.',
  birthday: 'Happy Birthday, my favourite person.',
  hugButton: 'One more hug?',
  /** Opens your WhatsApp chat with this message ready; she taps send. Leave the button "" to remove it. */
  hugBackButton: 'Send Shubh a hug back',
  hugBackMessage:
    "Heyyy Babyyyy, I just reached the end of our little world. Sending you the biggest hug back, and I'm not letting go❤️",
  /**
   * Your WhatsApp number with country code. It is published with the site, so anyone with the link can find it.
   * Leave "" to keep it private; she then picks your chat herself.
   */
  hugBackNumber: '+91 90829 75780',
  signature: 'Made with an unreasonable amount of love, just for you Mannat.',
};

// ─────────────────────────────────────────────────────────────────────────────
//  Sound
// ─────────────────────────────────────────────────────────────────────────────
export const sound = {
  /**
   * Leave "" to use the built-in music box tune (original, generated live in the
   * browser, no licence needed). Or drop a track you own or have licensed into
   * public/audio/ and put its path here, e.g. 'audio/our-song.mp3'.
   */
  musicSrc: '',
  /** Soft clicks and chimes on interactions. */
  effects: true,
};
