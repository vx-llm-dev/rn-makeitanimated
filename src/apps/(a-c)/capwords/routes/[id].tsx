import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWindowDimensions } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Lock, MoreHorizontal, Volume2 } from "lucide-react-native";
import Animated, { Easing, Keyframe } from "react-native-reanimated";
import { getWordById } from "../lib/data/words";
import { simulatePress } from "@/src/shared/lib/utils/simulate-press";
import { Header } from "../components/header";
import { DateAndNumberOfWords } from "../components/date-and-number-of-words";
import { SHARED_TRANSITION } from "../lib/constants/words";
import { ValidKeyframeProps } from "react-native-reanimated/lib/typescript/commonTypes";
import { fireHaptic } from "@/src/shared/lib/utils/fire-haptic";

// capwords-shared-transition-animation 🔽

const ENTER_DURATION = 300;
const STAGGER_DELAY = 100;

const keyframeDefinitions: ValidKeyframeProps = {
  0: {
    opacity: 0,
    transform: [{ translateY: 50 }, { scale: 0.8 }],
  },
  100: {
    opacity: 1,
    transform: [{ translateY: 0 }, { scale: 1 }],
    easing: Easing.in(Easing.ease),
  },
};

const enterStagger1 = new Keyframe(keyframeDefinitions)
  .duration(ENTER_DURATION)
  .delay(STAGGER_DELAY);
const enterStagger2 = new Keyframe(keyframeDefinitions)
  .duration(ENTER_DURATION)
  .delay(STAGGER_DELAY * 2);
const enterStagger3 = new Keyframe(keyframeDefinitions)
  .duration(ENTER_DURATION)
  .delay(STAGGER_DELAY * 3);

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const WordDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();

  const router = useRouter();

  const safeAreaInsets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const wordItem = useMemo(() => {
    if (!id) return null;
    return getWordById(id);
  }, [id]);

  if (!wordItem) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-lg text-gray-600">Word not found</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#F4F4F3]">
      <Header>
        <Header.Navigation>
          <Header.Left className="flex-1 justify-start">
            <Pressable
              onPress={() => {
                fireHaptic();
                router.back();
              }}
              className="p-2 -ml-2"
            >
              <ChevronLeft size={32} color="#333333" />
            </Pressable>
          </Header.Left>
          <Header.Center className="w-1/2">
            <DateAndNumberOfWords className="items-center" />
          </Header.Center>
          <Header.Right className="flex-1 justify-end">
            <Pressable
              onPress={simulatePress}
              className="bg-[#FEFEFF] size-10 rounded-full items-center justify-center"
            >
              <MoreHorizontal size={20} color="#333333" />
            </Pressable>
          </Header.Right>
          <Header.Right />
        </Header.Navigation>
        <Header.Content>
          <View />
        </Header.Content>
      </Header>

      <View className="items-center pt-12">
        <Animated.Image
          sharedTransitionTag={"main-word-card" + wordItem.id}
          sharedTransitionStyle={SHARED_TRANSITION}
          source={wordItem.imageSource}
          style={{ width: screenWidth * 0.5, height: screenWidth * 0.5 }}
        />
        <Animated.Text entering={enterStagger1} className="text-lg text-gray-500 text-center mb-1">
          {wordItem.secondaryWord}
        </Animated.Text>

        <Animated.View
          entering={enterStagger2}
          className="flex-row items-center justify-center gap-2"
        >
          <Text className="text-lg text-gray-500">{wordItem.phoneticTranscription}</Text>
          <Pressable onPress={simulatePress} className="p-1">
            <Volume2 size={18} color="#666666" strokeWidth={1.5} />
          </Pressable>
        </Animated.View>
      </View>

      <View
        className="absolute bottom-0 left-0 right-0"
        style={{
          paddingBottom: safeAreaInsets.bottom + 16,
        }}
      >
        <AnimatedPressable
          entering={enterStagger3}
          onPress={simulatePress}
          className="bg-[#FEFEFF] self-center rounded-full flex-row items-center justify-center gap-2 py-4 px-10 shadow-md shadow-neutral-200/25"
          style={{ borderCurve: "continuous" }}
        >
          <Lock size={20} color="#fb923c" strokeWidth={2} />
          <Text className="text-base font-semibold text-orange-400">View Examples</Text>
        </AnimatedPressable>
      </View>
    </View>
  );
};

export default WordDetail;

// capwords-shared-transition-animation 🔼
