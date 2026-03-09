import React, { FC, PropsWithChildren } from "react";
import { StyleSheet, Pressable, View, PressableProps } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Shimmer from "@/src/shared/components/shimmer";

// discord-button-shimmer-effect-animation 🔽

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Consistent timing for press scale animations */
const PRESS_ANIMATION_DURATION = 200;

type CustomButtonProps = Omit<PressableProps, "onPressIn" | "onPressOut"> & {
  /** When true, renders a sweeping shimmer highlight across the button */
  withShimmer?: boolean;
  onPressIn?: () => void;
  onPressOut?: () => void;
};

export const CustomButton: FC<PropsWithChildren<CustomButtonProps>> = ({
  children,
  withShimmer,
  onPressIn,
  onPressOut,
  ...props
}) => {
  // Controls button scale during press — creates tactile feedback
  const scale = useSharedValue(1);

  // Apply scale transform for press feedback — smooth transition between normal/pressed states
  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.get() }],
    };
  });

  return (
    <AnimatedPressable
      className="flex-1 bg-[#393A43] rounded-full"
      style={[styles.container, animatedContainerStyle]}
      onPressIn={() => {
        scale.set(withTiming(0.95, { duration: PRESS_ANIMATION_DURATION }));
        onPressIn?.();
      }}
      onPressOut={() => {
        scale.set(withTiming(1, { duration: PRESS_ANIMATION_DURATION }));
        onPressOut?.();
      }}
      {...props}
    >
      <Shimmer className="flex-row items-center justify-center gap-1 py-3.5 px-6 rounded-full overflow-hidden border-[0.5px] border-[#C7C8CE]/10">
        {withShimmer && (
          <Shimmer.Overlay
            width="30%"
            overlayAngle={30}
            repeatDelay={2000}
            animation={{
              type: "timing",
              config: {
                duration: 1750,
                easing: Easing.in(Easing.ease),
              },
            }}
          >
            <View className="flex-1 flex-row">
              <View className="w-[30%] bg-[#C7C8CE]/5" />
              <View className="w-[40%] bg-[#C7C8CE]/15" />
              <View className="w-[30%] bg-[#C7C8CE]/5" />
            </View>
          </Shimmer.Overlay>
        )}
        {children}
      </Shimmer>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderCurve: "continuous",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
});

// discord-button-shimmer-effect-animation 🔼
