import { Text, View, StyleSheet, useWindowDimensions, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import { colorKit } from "reanimated-color-picker";
import { FC } from "react";
import { SAFE_RIPPLE_GAP } from "../../lib/constants/total-steps";

// go-club-total-steps-shader-ripple-animation 🔽

type Props = {
  contentRef: React.RefObject<View | null>;
};

export const Content: FC<Props> = ({ contentRef }) => {
  const { width, height } = useWindowDimensions();

  return (
    <View
      ref={contentRef}
      className="items-start justify-end px-8 bg-[#311FFD] pb-safe-offset-6"
      /**
       * Add SAFE_RIPPLE_GAP to dimensions to prevent ripple clipping at edges.
       * The ripple effect can extend beyond the viewport, so extra space ensures
       * the full animation is captured in the snapshot.
       */
      style={{ width: width + SAFE_RIPPLE_GAP, height: height + SAFE_RIPPLE_GAP }}
      /**
       * Critical for Skia makeImageFromView: prevents React Native from optimizing
       * away this view during layout. Required for snapshot capture to work.
       */
      collapsable={false}
    >
      <View className="mb-24">
        <View>
          <Text className="text-white text-9xl font-bold leading-none mb-8 -ml-1">28</Text>
          {/**
           * Masked gradient overlay creating a subtle fade effect on the number.
           * Uses MaskedView to apply gradient only within text bounds.
           *
           * Platform-specific mask color: Android requires black for proper masking,
           * iOS uses white. The invisible text below ensures proper layout spacing.
           */}
          <MaskedView
            maskElement={
              <Text
                className="text-9xl font-bold leading-none mb-8 -ml-1"
                style={{ color: Platform.OS === "android" ? "black" : "white" }}
              >
                28
              </Text>
            }
            style={StyleSheet.absoluteFill}
          >
            <LinearGradient
              colors={[
                colorKit.setAlpha("#311FFD", 0.7).hex(),
                colorKit.setAlpha("#311FFD", 0).hex(),
              ]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Text className="opacity-0 text-9xl font-bold leading-none mb-8 -ml-1">28</Text>
          </MaskedView>
        </View>
        <Text className="text-white text-9xl font-bold leading-none mb-8 -ml-1">568</Text>
        <Text className="text-white text-5xl font-semibold mb-4">Steps</Text>
        <Text className="text-white text-base font-semibold leading-6 ">
          23,3 km using GO since Jan 23, 2026
        </Text>
      </View>
    </View>
  );
};

// go-club-total-steps-shader-ripple-animation 🔼
