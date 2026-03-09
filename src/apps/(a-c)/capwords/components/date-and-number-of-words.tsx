import { View } from "react-native";
import { MOCK_DAILY_WORDS_DATA } from "../lib/data/words";
import Animated from "react-native-reanimated";
import { SHARED_TRANSITION } from "../lib/constants/words";

// capwords-shared-transition-animation 🔽

type Props = {
  className?: string;
};

/**
 * Renders the date and word count as Animated.Text elements with shared transition tags.
 * These tags ("date-and-number-of-words-date", "date-and-number-of-words-word-count")
 * must match identical tags on the detail screen so the text morphs smoothly during navigation.
 * Animated.Text (not plain Text) is required for Reanimated to track shared element transitions.
 */
export const DateAndNumberOfWords = ({ className }: Props) => {
  const dailyEntry = MOCK_DAILY_WORDS_DATA[0];

  return (
    <View className={className}>
      {/* Static tag — only one date header exists at a time, so no dynamic suffix needed */}
      <Animated.Text
        sharedTransitionTag="date-and-number-of-words-date"
        sharedTransitionStyle={SHARED_TRANSITION}
        className="text-3xl font-medium font-serif text-gray-900"
      >
        {dailyEntry.date}
      </Animated.Text>
      {/* Static tag — same reasoning; word count header is a singleton on each screen */}
      <Animated.Text
        sharedTransitionTag="date-and-number-of-words-word-count"
        sharedTransitionStyle={SHARED_TRANSITION}
        className="text-base text-gray-600"
      >
        {dailyEntry.wordCount} Words
      </Animated.Text>
    </View>
  );
};

// capwords-shared-transition-animation 🔼
