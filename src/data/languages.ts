/** "I love you" in many languages. `lang` is the BCP-47 tag for screen readers. */
export type Phrase = { lang: string; name: string; text: string };

export const PHRASES: Phrase[] = [
  { lang: 'en', name: 'English', text: 'I love you' },
  { lang: 'hi', name: 'Hindi', text: 'मैं तुमसे प्यार करता हूँ' },
  { lang: 'fr', name: 'French', text: "Je t'aime" },
  { lang: 'es', name: 'Spanish', text: 'Te amo' },
  { lang: 'it', name: 'Italian', text: 'Ti amo' },
  { lang: 'de', name: 'German', text: 'Ich liebe dich' },
  { lang: 'ja', name: 'Japanese', text: '愛してる' },
  { lang: 'ko', name: 'Korean', text: '사랑해' },
  { lang: 'pt', name: 'Portuguese', text: 'Eu te amo' },
  { lang: 'ar', name: 'Arabic', text: 'أحبك' },
  { lang: 'zh', name: 'Mandarin', text: '我爱你' },
  { lang: 'ru', name: 'Russian', text: 'Я тебя люблю' },
  { lang: 'tr', name: 'Turkish', text: 'Seni seviyorum' },
  { lang: 'bn', name: 'Bengali', text: 'আমি তোমাকে ভালোবাসি' },
  { lang: 'gu', name: 'Gujarati', text: 'હું તને પ્રેમ કરું છું' },
  { lang: 'nl', name: 'Dutch', text: 'Ik hou van jou' },
  { lang: 'sv', name: 'Swedish', text: 'Jag älskar dig' },
  { lang: 'pl', name: 'Polish', text: 'Kocham cię' },
  { lang: 'el', name: 'Greek', text: 'Σ’αγαπώ' },
  { lang: 'id', name: 'Indonesian', text: 'Aku cinta kamu' },
  { lang: 'sw', name: 'Swahili', text: 'Nakupenda' },
  { lang: 'ga', name: 'Irish', text: 'Gráim thú' },
  { lang: 'fi', name: 'Finnish', text: 'Minä rakastan sinua' },
  { lang: 'vi', name: 'Vietnamese', text: 'Anh yêu em' },
  { lang: 'tl', name: 'Filipino', text: 'Mahal kita' },
  { lang: 'mr', name: 'Marathi', text: 'माझं तुझ्यावर प्रेम आहे' },
  { lang: 'pa', name: 'Punjabi', text: 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ' },
  { lang: 'ta', name: 'Tamil', text: 'நான் உன்னை காதலிக்கிறேன்' },
  { lang: 'ur', name: 'Urdu', text: 'میں تم سے محبت کرتا ہوں' },
  { lang: 'he', name: 'Hebrew', text: 'אני אוהב אותך' },
  { lang: 'th', name: 'Thai', text: 'ฉันรักคุณ' },
  { lang: 'la', name: 'Latin', text: 'Te amo' },
];

/** Google Fonts families that cover the non-Latin scripts above. Loaded subset to these phrases only. */
export const SCRIPT_FONTS = [
  'Noto Sans', // Greek, with its accents
  'Noto Sans Devanagari',
  'Noto Sans Gujarati',
  'Noto Sans Bengali',
  'Noto Sans Arabic',
  'Noto Sans JP',
  'Noto Sans KR',
  'Noto Sans SC',
  'Noto Sans Gurmukhi',
  'Noto Sans Tamil',
  'Noto Sans Hebrew',
  'Noto Sans Thai',
];
