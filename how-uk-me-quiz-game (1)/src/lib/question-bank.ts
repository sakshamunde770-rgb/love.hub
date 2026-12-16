export type CatMood = "hero" | "asking" | "happy" | "shy" | "trophy";

export interface QuestionTemplate {
  key: string;
  questionText: string;
  options: [string, string, string, string];
  defaultCorrectIndex: number;
  mood: CatMood;
}

export const HINGLISH_QUESTION_BANK: QuestionTemplate[] = [
  {
    key: "h-mood",
    questionText: "Mera sabse favourite weekend mood kya hota hai?",
    options: [
      "Late night drive + music",
      "Chai, blanket & Netflix",
      "Friends ke saath cafe hopping",
      "Shopping & cute photos",
    ],
    defaultCorrectIndex: 1,
    mood: "asking",
  },
  {
    key: "h-drink",
    questionText: "Agar tum mujhe treat doge, toh main kya order karungi?",
    options: [
      "Iced caramel latte / Cold coffee",
      "Boba milk tea / Strawberry shake",
      "Desi masala chai",
      "Fresh mango smoothie",
    ],
    defaultCorrectIndex: 0,
    mood: "happy",
  },
  {
    key: "h-reply",
    questionText: "Main Insta DM ya WhatsApp pe kitni der me reply karti hoon?",
    options: [
      "2 seconds me online hoon!",
      "10-15 min ke andar",
      "Mann me reply karke bhool jaati hoon",
      "Raat ko ek sath sabko",
    ],
    defaultCorrectIndex: 2,
    mood: "shy",
  },
  {
    key: "h-pet",
    questionText: "Sabse cute vibe mujhe kis cheez se aati hai?",
    options: [
      "Fluffy kittens & cat ears",
      "Golden retriever puppies",
      "Pink aesthetic sunsets",
      "Cozy rainy evenings",
    ],
    defaultCorrectIndex: 0,
    mood: "happy",
  },
  {
    key: "h-food",
    questionText: "Mera ultimate late-night craving food kaunsa hai?",
    options: [
      "Cheesy pizza slices",
      "Spicy Maggi noodles",
      "Golgappe / Street chaat",
      "Chocolate brownie ice cream",
    ],
    defaultCorrectIndex: 1,
    mood: "asking",
  },
  {
    key: "h-superpower",
    questionText: "Agar ek superpower mile, toh main kya choose karungi?",
    options: [
      "Mind reading (sabka secret pata!)",
      "Teleport anywhere instantly",
      "Time travel to best memories",
      "Become invisible for 1 day",
    ],
    defaultCorrectIndex: 1,
    mood: "asking",
  },
  {
    key: "h-angry",
    questionText: "Jab main gussa hoti hoon toh mujhe kaise manana chahiye?",
    options: [
      "Mera fav snack khila do",
      "Cute sorry note + tight hug",
      "Funny reels bhej do",
      "Thoda space do, khud normal ho jaungi",
    ],
    defaultCorrectIndex: 0,
    mood: "shy",
  },
  {
    key: "h-phone",
    questionText: "Mere phone me sabse zyada time kis app pe jaata hai?",
    options: [
      "Instagram Reels",
      "YouTube / Netflix",
      "Spotify music",
      "Snapchat streaks",
    ],
    defaultCorrectIndex: 0,
    mood: "asking",
  },
  {
    key: "h-color",
    questionText: "Mera signature aesthetic colour palette kaunsa hai?",
    options: [
      "Pastel pink & cream",
      "Soft lavender & white",
      "All-black classic vibe",
      "Sky blue & mint",
    ],
    defaultCorrectIndex: 0,
    mood: "happy",
  },
  {
    key: "h-trust",
    questionText: "Meri friendship me sabse zaroori cheez kya hai?",
    options: [
      "100% honesty & loyalty",
      "Non-stop memes & gossip",
      "Always picking up my call",
      "Never judging my crazy side",
    ],
    defaultCorrectIndex: 0,
    mood: "trophy",
  },
  {
    key: "h-alarm",
    questionText: "Subah uthne ke liye mujhe kitne alarms lagane padte hain?",
    options: [
      "Sirf 1 — seedha uth jaati hoon",
      "3-4 snooze taps pakke hain",
      "8+ alarms every 5 minutes",
      "Mummy ka shout hi mera alarm hai",
    ],
    defaultCorrectIndex: 2,
    mood: "shy",
  },
  {
    key: "h-trip",
    questionText: "Mera dream vacation destination kahan ka hai?",
    options: [
      "Tokyo (cute cafes & vibes)",
      "Paris (aesthetic streets)",
      "Maldives / Bali beach",
      "Manali / Snowy mountains",
    ],
    defaultCorrectIndex: 0,
    mood: "happy",
  },
  {
    key: "h-music",
    questionText: "Mere headphones me mostly kya chal raha hota hai?",
    options: [
      "Romantic Bollywood / Lo-fi",
      "Punjabi hype beats",
      "English pop / Taylor vibes",
      "K-pop / Anime OSTs",
    ],
    defaultCorrectIndex: 0,
    mood: "asking",
  },
  {
    key: "h-secret",
    questionText: "Meri sabse badi red flag habit kya hai?",
    options: [
      "Overthinking everything at 2 AM",
      "Saying 'bas 5 min me aa rahi'",
      "Online shopping impulsively",
      "Forgetting to reply after reading",
    ],
    defaultCorrectIndex: 1,
    mood: "shy",
  },
];

export const ENGLISH_QUESTION_BANK: QuestionTemplate[] = [
  {
    key: "e-weekend",
    questionText: "What is my absolute favorite way to spend a weekend?",
    options: [
      "Cozy blanket, snacks & binge-watching",
      "Late night drive with loud music",
      "Cute cafe hopping with besties",
      "Shopping & taking aesthetic photos",
    ],
    defaultCorrectIndex: 0,
    mood: "asking",
  },
  {
    key: "e-drink",
    questionText: "If you surprise me with a drink, what should it be?",
    options: [
      "Iced caramel latte",
      "Strawberry boba milk tea",
      "Hot cozy masala chai",
      "Classic chocolate milkshake",
    ],
    defaultCorrectIndex: 1,
    mood: "happy",
  },
  {
    key: "e-text",
    questionText: "How fast do I usually reply to Instagram DMs?",
    options: [
      "Instantly (zero chill!)",
      "Within 10–15 minutes",
      "I reply in my head and forget",
      "All at once at midnight",
    ],
    defaultCorrectIndex: 2,
    mood: "shy",
  },
  {
    key: "e-food",
    questionText: "What is my ultimate 1 AM comfort craving?",
    options: [
      "Cheesy pizza slices",
      "Spicy instant noodles",
      "Ice cream straight from the tub",
      "Loaded crispy fries",
    ],
    defaultCorrectIndex: 1,
    mood: "asking",
  },
  {
    key: "e-vibe",
    questionText: "Which aesthetic matches my personality the most?",
    options: [
      "Soft pastel pink & cozy cat ears",
      "Minimal chic monochrome",
      "Dreamy lavender sunset",
      "Sporty streetwear energy",
    ],
    defaultCorrectIndex: 0,
    mood: "happy",
  },
  {
    key: "e-superpower",
    questionText: "If I could pick one superpower right now, what would it be?",
    options: [
      "Teleport anywhere instantly",
      "Read everyone's minds",
      "Freeze time for extra sleep",
      "Talk to cute cats & dogs",
    ],
    defaultCorrectIndex: 3,
    mood: "happy",
  },
  {
    key: "e-cheer",
    questionText: "When I'm having a bad day, what cheers me up fastest?",
    options: [
      "My favorite snack & comfort food",
      "Sending chaotic funny reels",
      "A long honest vent call",
      "A cozy nap & cute hug",
    ],
    defaultCorrectIndex: 0,
    mood: "shy",
  },
  {
    key: "e-app",
    questionText: "Which app takes up way too much of my screen time?",
    options: [
      "Instagram Reels",
      "YouTube / Netflix",
      "Spotify playlists",
      "Snapchat / WhatsApp",
    ],
    defaultCorrectIndex: 0,
    mood: "asking",
  },
  {
    key: "e-trip",
    questionText: "Where is my #1 dream vacation destination?",
    options: [
      "Tokyo (neon lights & cute cafes)",
      "Paris (dreamy aesthetic walks)",
      "Bali / Tropical beach villa",
      "Swiss snowy mountains",
    ],
    defaultCorrectIndex: 0,
    mood: "asking",
  },
  {
    key: "e-loyalty",
    questionText: "What do I value the most in a real best friend?",
    options: [
      "Unshakable loyalty & honesty",
      "Matching chaotic humor",
      "Listening without judging",
      "Always celebrating my wins",
    ],
    defaultCorrectIndex: 0,
    mood: "trophy",
  },
  {
    key: "e-alarm",
    questionText: "How many alarms do I set before actually waking up?",
    options: [
      "Just 1 (morning legend)",
      "Around 3 snoozes",
      "7+ alarms spaced 5 mins apart",
      "I wake up whenever I wake up",
    ],
    defaultCorrectIndex: 2,
    mood: "shy",
  },
  {
    key: "e-movie",
    questionText: "What movie night genre do I always pick?",
    options: [
      "Cute rom-com or animated film",
      "Plot-twist mystery thriller",
      "Laugh-out-loud comedy",
      "Late night horror (regretting it!)",
    ],
    defaultCorrectIndex: 0,
    mood: "asking",
  },
];

export function getDefaultTenQuestions(language: "hinglish" | "en"): QuestionTemplate[] {
  const bank = language === "en" ? ENGLISH_QUESTION_BANK : HINGLISH_QUESTION_BANK;
  return bank.slice(0, 10);
}

export function getQuestionBank(language: "hinglish" | "en"): QuestionTemplate[] {
  return language === "en" ? ENGLISH_QUESTION_BANK : HINGLISH_QUESTION_BANK;
}
