import { ImageSourcePropType } from "react-native";
import mouseImage from "../../../../../../assets/images/apps/cap-words/mouse.png";
import iceCreamImage from "../../../../../../assets/images/apps/cap-words/ice-cream.png";

// capwords-shared-transition-animation 🔽

/**
 * Each WordItem's `id` is used to generate unique `sharedTransitionTag` values
 * (e.g., `"main-word-card" + id`) so the correct image animates between list → detail.
 * IDs must be stable and unique across all daily entries to avoid tag collisions.
 */
export type WordItem = {
  id: string;
  word: string;
  secondaryWord: string;
  phoneticTranscription: string;
  imageSource: ImageSourcePropType;
};

export type DailyWordsEntry = {
  date: string; // e.g., "Feb 09"
  wordCount: number; // The number of words for this day
  words: WordItem[];
};

export const MOCK_DAILY_WORDS_DATA: DailyWordsEntry[] = [
  {
    date: "Feb 09",
    wordCount: 2,
    words: [
      {
        id: "computer-mouse-feb-09",
        word: "Computer Mouse",
        secondaryWord: "Computer Mouse",
        phoneticTranscription: "/kəm'pju:.tə maʊs/",
        imageSource: mouseImage,
      },
      {
        id: "ice-cream-cone-feb-09",
        word: "Ice Cream Cone",
        secondaryWord: "Ice Cream Cone",
        phoneticTranscription: "/'aıs ,kri:m koʊn/",
        imageSource: iceCreamImage,
      },
    ],
  },
];

// Helper function to get all words flattened
export const getAllWords = (): WordItem[] => {
  return MOCK_DAILY_WORDS_DATA.flatMap((entry) => entry.words);
};

// Helper function to get word by id
export const getWordById = (id: string): WordItem | undefined => {
  return getAllWords().find((word) => word.id === id);
};

// Helper function to get daily entry by date
export const getDailyEntryByDate = (date: string): DailyWordsEntry | undefined => {
  return MOCK_DAILY_WORDS_DATA.find((entry) => entry.date === date);
};

// capwords-shared-transition-animation 🔼
