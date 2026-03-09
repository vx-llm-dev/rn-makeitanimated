import { Pressable, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import type { WordItem } from "../lib/data/words";
import Animated from "react-native-reanimated";
import { SHARED_TRANSITION } from "../lib/constants/words";
import { fireHaptic } from "@/src/shared/lib/utils/fire-haptic";

// capwords-shared-transition-animation 🔽

type WordCardProps = {
  wordItem: WordItem;
};

export const WordCard = ({ wordItem }: WordCardProps) => {
  const { width: screenWidth } = useWindowDimensions();

  // Navigates to the detail route; Reanimated matches sharedTransitionTag values
  // between this screen and the detail screen to create the shared element transition.
  const handlePress = () => {
    fireHaptic();
    router.push(`/capwords/${wordItem.id}`);
  };

  return (
    // Outer container: 50% screen width — creates a 2-column grid when used with numColumns={2}
    <View
      style={{
        width: screenWidth * 0.5,
        height: screenWidth * 0.5,
      }}
      className="items-center justify-center"
    >
      <Pressable onPress={handlePress}>
        {/* Animated.Image is required for shared element transitions (Reanimated tracks
            elements via sharedTransitionTag). The tag is per-item so each card image
            independently morphs to its matching element on the detail screen.
            Image is 35% screen width (70% of the 50% cell) for visual breathing room. */}
        <Animated.Image
          sharedTransitionTag={"main-word-card" + wordItem.id}
          sharedTransitionStyle={SHARED_TRANSITION}
          source={wordItem.imageSource}
          style={{
            width: screenWidth * 0.35,
            height: screenWidth * 0.35,
          }}
        />
      </Pressable>
    </View>
  );
};

// capwords-shared-transition-animation 🔼
