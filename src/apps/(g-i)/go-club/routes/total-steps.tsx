import { useWindowDimensions, View, Pressable, Text } from "react-native";
import { Content } from "../components/total-steps/content";
import { useEffect, useRef, useState } from "react";
import { makeImageFromView, SkImage } from "@shopify/react-native-skia";
import { RippleView } from "../components/total-steps/ripple-view";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { simulatePress } from "@/src/shared/lib/utils/simulate-press";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X } from "lucide-react-native";
import { SAFE_RIPPLE_GAP } from "../lib/constants/total-steps";

// go-club-total-steps-shader-ripple-animation 🔽

export const TotalSteps = () => {
  /**
   * Snapshot state: stores the captured view as SkImage for shader rendering.
   */
  const [snapshot, setSnapshot] = useState<SkImage | null>(null);

  /**
   * Ref to the content view that will be captured as an image.
   * Used by makeImageFromView to create snapshot for shader effect.
   */
  const contentRef = useRef<View>(null);

  const safeAreaInsets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  /**
   * Capture the content view as an image for shader rendering.
   *
   * Platform-specific handling:
   * - iOS: Can use SkImage directly in shaders
   *
   * The snapshot is used as the source image that the ripple shader distorts.
   */
  const getSnapshot = async () => {
    try {
      if (contentRef.current) {
        const snapshot = await makeImageFromView<View | null>(contentRef);
        setSnapshot(snapshot);
      }
    } catch (error) {
      console.log(error);
    }
  };

  /**
   * Capture snapshot after a delay to ensure content is fully rendered.
   * 250ms delay allows layout to complete and prevents capturing blank/partial views.
   */
  useEffect(() => {
    setTimeout(() => {
      getSnapshot();
    }, 250);
  }, []);

  return (
    <View className="flex-1 items-center justify-center" collapsable={false}>
      {/* 
        Content view rendered off-screen (or behind RippleView).
        This is what gets captured as the snapshot for the shader effect.
      */}
      <Content contentRef={contentRef} />
      <View className="absolute">
        {/**
         * RippleView overlays the content and applies shader distortion on tap.
         * Only rendered after snapshot is captured to prevent flash of unstyled content.
         *
         * Dimensions include SAFE_RIPPLE_GAP to match content snapshot size and
         * prevent clipping of ripple effects at edges.
         */}
        {snapshot && (
          <RippleView
            width={width + SAFE_RIPPLE_GAP}
            height={height + SAFE_RIPPLE_GAP}
            snapshot={snapshot}
          />
        )}
      </View>
      <Pressable
        onPress={simulatePress}
        className="absolute top-safe-offset-3 right-2 z-10 p-3 self-start rounded-full"
        style={{ top: safeAreaInsets.top + 12 }}
      >
        <X size={20} color="white" strokeWidth={2.5} />
      </Pressable>
      <Pressable
        onPress={simulatePress}
        className="absolute left-5 flex-row items-center justify-center rounded-full bg-[#2B64F8] px-6 py-3 gap-3"
        style={{
          borderCurve: "continuous",
          bottom: safeAreaInsets.bottom + 24,
        }}
      >
        <FontAwesome6 name="share" size={18} color="white" />
        <Text className="text-white font-semibold text-lg">Share</Text>
      </Pressable>
    </View>
  );
};

// go-club-total-steps-shader-ripple-animation 🔼
