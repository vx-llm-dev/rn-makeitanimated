import { useCallback } from "react";
import { Pressable, Text } from "react-native";
import Animated, {
  cancelAnimation,
  FadeIn,
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { fireHaptic } from "@/src/shared/lib/utils/fire-haptic";

// runbuds-hold-to-end-run-button-animation 🔽

/** Time user must hold to complete; drives fill progress 0→1 */
const DEFAULT_HOLD_DURATION_MS = 3000;
/** Scale on press for tactile feedback; subtle enough to feel responsive */
const PRESS_SCALE = 0.96;
/** Press-in scale animation duration; slightly slower for natural feel */
const PRESS_SCALE_IN = 250;
/** Press-out / reset duration; snappy for release feedback */
const PRESS_SCALE_OUT = 200;

type HoldToEndButtonProps = {
  onEndRun?: () => void;
  holdToEndTime?: number;
};

/**
 * Wraps Pressable so we can apply animated styles (scale) that run on the UI thread.
 * createAnimatedComponent enables Reanimated to drive transform/opacity without JS bridge.
 * @see https://docs.swmansion.com/react-native-reanimated/docs/core/createAnimatedComponent
 */
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const HoldToEndButton = ({
  onEndRun,
  holdToEndTime = DEFAULT_HOLD_DURATION_MS,
}: HoldToEndButtonProps) => {
  /** 0→1 over hold duration; drives fill width and black text reveal */
  const fillProgress = useSharedValue(0);
  /** Scale for press feedback; 1 = normal, PRESS_SCALE when pressed */
  const pressScale = useSharedValue(1);
  /** Text left edge x position in container; used to compute textStartProgress */
  const textXShared = useSharedValue(0);
  /** White/black text width; used for black text translateX interpolation range */
  const textWidthShared = useSharedValue(0);
  /** Button width; drives fill width and progress-to-pixel calculations */
  const buttonWidthShared = useSharedValue(0);

  useAnimatedReaction(
    () => fillProgress.get(),
    (progress) => {
      if (progress === 1) {
        scheduleOnRN(fireHaptic);
      }
    },
  );

  /** Progress (0-1) at which fill reaches the text left edge */
  const textStartProgress = useDerivedValue(() => {
    const buttonWidth = buttonWidthShared.get();
    const textX = textXShared.get();
    return buttonWidth > 0 ? Math.min(1, Math.max(0, textX / buttonWidth)) : 0;
  });

  /** Progress (0-1) at which fill reaches the text right edge */
  const textEndProgress = useDerivedValue(() => {
    const buttonWidth = buttonWidthShared.get();
    const textX = textXShared.get();
    const textWidth = textWidthShared.get();
    return buttonWidth > 0 ? Math.min(1, Math.max(0, (textX + textWidth) / buttonWidth)) : 0;
  });

  const handlePressIn = useCallback(() => {
    fireHaptic();
    fillProgress.set(withTiming(1, { duration: holdToEndTime }));
    pressScale.set(withTiming(PRESS_SCALE, { duration: PRESS_SCALE_IN }));
  }, [fillProgress, pressScale, holdToEndTime]);

  /** On release: if complete (progress=1) run onEndRun; else cancel fill and reset */
  const handlePressOut = useCallback(() => {
    if (fillProgress.get() === 1) {
      pressScale.set(
        withTiming(1, { duration: PRESS_SCALE_OUT }, () => {
          /* scheduleOnRN: onEndRun uses Alert/setState; must run on JS thread */
          if (onEndRun) {
            scheduleOnRN(onEndRun);
          }
        }),
      );
    } else {
      cancelAnimation(fillProgress);
      fillProgress.set(withTiming(0, { duration: PRESS_SCALE_OUT }));
      pressScale.set(withTiming(1, { duration: PRESS_SCALE_IN }));
    }
  }, [fillProgress, pressScale, onEndRun]);

  /** Capture button width for fill/interpolation; layout runs after first render */
  const handleButtonLayout = useCallback(
    (event: { nativeEvent: { layout: { width: number } } }) => {
      buttonWidthShared.set(event.nativeEvent.layout.width);
    },
    [buttonWidthShared],
  );

  /** Capture text x/width for textStartProgress/textEndProgress; enables text-aligned reveal */
  const handleTextLayout = useCallback(
    (event: { nativeEvent: { layout: { width: number; x: number } } }) => {
      textXShared.set(event.nativeEvent.layout.x);
      textWidthShared.set(event.nativeEvent.layout.width);
    },
    [textXShared, textWidthShared],
  );

  /** Press feedback: scale down on hold, spring back on release */
  const containerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pressScale.get() }],
    };
  });

  /**
   * Fill row: full-width white bar + black text. translateX moves the row left-to-right.
   * interpolate(progress, [0,1], [-width,0]): at 0 row is off-screen left; at 1 fully visible.
   * Creates "fill from left" effect; overflow-hidden on parent clips the reveal.
   */
  const fillRowAnimatedStyle = useAnimatedStyle(() => {
    const progress = fillProgress.get();
    const translateX = interpolate(progress, [0, 1], [-buttonWidthShared.get(), 0]);
    return {
      transform: [{ translateX }],
    };
  });

  /**
   * Black text reveal: translateX slides text left as fill passes over it.
   * interpolate(progress, [start,end], [0,-textWidth]): from fill-left-edge to fill-right-edge,
   * text moves 0→-textWidth so it aligns under the white fill (reveal effect).
   * progress < start: no movement; progress ≥ end: fully translated. Clamped via Math.max(end, start).
   */
  const blackTextAnimatedStyle = useAnimatedStyle(() => {
    const progress = fillProgress.get();
    const start = textStartProgress.get();
    const end = Math.max(textEndProgress.get(), start);
    const textWidth = textWidthShared.get();
    const translateX = progress < start ? 0 : interpolate(progress, [start, end], [0, -textWidth]);
    return {
      transform: [{ translateX }],
    };
  });

  return (
    <AnimatedPressable
      entering={FadeIn}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onLayout={handleButtonLayout}
      className="rounded-full h-16 px-12 items-center justify-center overflow-hidden border-2 border-white"
      style={[containerAnimatedStyle, { borderCurve: "continuous" }]}
    >
      {/* Base layer: white text (always visible) */}
      <Text className="text-white text-lg font-medium" onLayout={handleTextLayout}>
        Hold to end run
      </Text>

      {/* overflow-hidden clips fill row; enables left-to-right reveal as translateX animates */}
      <Animated.View
        className="absolute h-full flex-row items-center overflow-hidden"
        style={[fillRowAnimatedStyle, { width: buttonWidthShared }]}
      >
        <Animated.View className="h-full bg-white" style={{ width: buttonWidthShared }} />
        <Animated.Text className="text-black text-lg font-medium" style={blackTextAnimatedStyle}>
          Hold to end run
        </Animated.Text>
      </Animated.View>
    </AnimatedPressable>
  );
};

// runbuds-hold-to-end-run-button-animation 🔼
