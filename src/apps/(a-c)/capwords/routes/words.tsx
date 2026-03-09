/**
 * CRITICAL: Shared element transitions require the Reanimated feature flag in package.json:
 *
 *   "reanimated": {
 *     "staticFeatureFlags": {
 *       "ENABLE_SHARED_ELEMENT_TRANSITIONS": true
 *     }
 *   }
 *
 * Without this flag, sharedTransitionTag / sharedTransitionStyle props are silently ignored.
 */
import { FlatList, Pressable, View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Header } from "../components/header";
import { DateAndNumberOfWords } from "../components/date-and-number-of-words";
import { WordCard } from "../components/word-card";
import { DottedBackground } from "../components/dotted-background";
import { CaptureButton } from "../components/capture-button";
import { MOCK_DAILY_WORDS_DATA, WordItem } from "../lib/data/words";
import { simulatePress } from "@/src/shared/lib/utils/simulate-press";
import { ChevronLeft, ChevronRight, Gift } from "lucide-react-native";

// capwords-shared-transition-animation 🔽

/**
 * Words list screen — the source screen for shared element transitions.
 * WordCard images and DateAndNumberOfWords text have sharedTransitionTag props
 * that Reanimated matches against identical tags on the detail screen.
 * On navigation, matched elements morph position/size with the spring config from SHARED_TRANSITION.
 */
const Words = () => {
  const safeAreaInsets = useSafeAreaInsets();

  // Get the first daily entry for display (or could be dynamic based on selected date)
  const dailyEntry = MOCK_DAILY_WORDS_DATA[0];

  const renderWordCard = ({ item }: { item: WordItem }) => {
    return <WordCard wordItem={item} />;
  };

  return (
    <View className="flex-1 bg-gray-100">
      {/* Dotted Background */}
      <DottedBackground />

      {/* Custom Header */}
      <Header>
        <Header.Navigation>
          <Header.Left className="flex-1 justify-start">
            <Pressable onPress={simulatePress} className="p-2 -ml-2">
              <ChevronLeft size={32} color="#333333" />
            </Pressable>
          </Header.Left>
          <Header.Right className="flex-1 items-center justify-end">
            <Pressable
              onPress={simulatePress}
              className="flex-row items-center gap-2 bg-[#C5A282] px-3 py-3 rounded-full"
              style={{ borderCurve: "continuous" }}
            >
              <View>
                <Gift size={16} color="white" strokeWidth={2} />
                <View className="absolute -top-0.5 -right-0.5 size-1.5 bg-pink-400 rounded-full" />
              </View>
              <Text className="text-xs font-semibold text-white">Welcome! Save 40%</Text>
              <ChevronRight size={14} color="white" strokeWidth={2} />
            </Pressable>
          </Header.Right>
          <Header.Right />
        </Header.Navigation>
        {/* DateAndNumberOfWords contains Animated.Text elements with shared transition
            tags — they animate to matching tags on the detail screen during navigation */}
        <Header.Content>
          <DateAndNumberOfWords />
        </Header.Content>
      </Header>

      {/* numColumns={2} pairs with WordCard's 50%-width container to form a 2-column grid.
          Each WordCard's Animated.Image has a unique sharedTransitionTag per word ID. */}
      <FlatList
        data={dailyEntry.words}
        renderItem={renderWordCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperClassName="mb-6"
        contentContainerStyle={{
          paddingBottom: safeAreaInsets.bottom + 100,
        }}
      />

      {/* Floating Action Button */}
      <CaptureButton />
    </View>
  );
};

export default Words;

// capwords-shared-transition-animation 🔼
