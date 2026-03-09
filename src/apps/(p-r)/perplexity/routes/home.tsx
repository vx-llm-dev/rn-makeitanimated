import { View, Text, Pressable, Keyboard, TextInput, Platform } from "react-native";
import { AudioLines, LayoutGrid, Mic, Plus, Search } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { simulatePress } from "@/src/shared/lib/utils/simulate-press";
import { useEffect, useRef, useState } from "react";
import { AddFileModal } from "../components/add-file-modal";
import BreathingIcon from "../components/breathing-icon";
import { useAndroidNote } from "@/src/shared/lib/hooks/use-android-note";
import Shimmer from "@/src/shared/components/shimmer";
import { useMaxKeyboardHeight } from "@/src/shared/lib/hooks/use-max-keyboard-height";
import {
  KeyboardController,
  KeyboardStickyView,
  useKeyboardState,
} from "react-native-keyboard-controller";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

// perplexity-text-input-freeze-on-modal-open-animation 🔽

// Swipe threshold in pixels: upward swipe must exceed -50px to trigger focus
// Negative Y translation indicates upward gesture direction
const SWIPE_UP_THRESHOLD = -50;

export default function Home() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  // Tracks if text input was focused before modal opened - used to restore focus state
  const [isTextInputFocused, setIsTextInputFocused] = useState(false);
  // Dynamic offset for KeyboardStickyView: when modal opens, this freezes the text input
  // at its current keyboard-elevated position, preventing visual jump
  const [keyboardOffsetClosed, setKeyboardOffsetClosed] = useState(0);
  const [value, setValue] = useState("");

  const insets = useSafeAreaInsets();

  useAndroidNote(
    "Regarding Bottom Sheet Backdrop. Android doesn't reliably support blur overlays. For consistency and performance, the fallback bottom sheet interpolates background color rather than applying a blur effect.",
  );

  const textInputRef = useRef<TextInput>(null);

  // Maximum keyboard height across all device configurations - used to calculate
  // the exact offset needed to freeze text input position when modal opens
  const maxKeyboardHeight = useMaxKeyboardHeight();

  const isKeyboardVisible = useKeyboardState((state) => state.isVisible);

  // Restores text input focus after modal closes
  // When modal was opened while text input was focused, this effect restores keyboard focus
  // to maintain user's interaction context. setFocusTo("current") ensures the previously
  // focused input regains focus, and isTextInputFocused flag is reset to prevent re-triggering
  useEffect(() => {
    if (!isModalVisible && isTextInputFocused) {
      KeyboardController.setFocusTo("current");
      setIsTextInputFocused(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isModalVisible]);

  // Resets keyboard offset when all conditions are cleared
  // After modal closes and keyboard dismisses, this clears the frozen position offset
  // that was applied to prevent visual jump. 200ms delay ensures keyboard animation
  // completes before resetting offset, preventing visual glitches during transition
  useEffect(() => {
    if (!isKeyboardVisible && !isModalVisible && !isTextInputFocused) {
      setTimeout(() => {
        setKeyboardOffsetClosed(0);
      }, 200);
    }
  }, [isKeyboardVisible, isModalVisible, isTextInputFocused]);

  // Pan gesture enables swipe-to-focus interaction: upward swipe focuses text input
  // runOnJS(true) ensures focus call executes on JS thread for reliability
  const panGesture = Gesture.Pan()
    .onEnd((event) => {
      if (event.translationY <= SWIPE_UP_THRESHOLD) {
        setKeyboardOffsetClosed(0); // Reset sticky offset
        setTimeout(() => {
          textInputRef.current?.focus();
        }, 100); // Small delay to ensure gesture finishes
      }
    })
    .runOnJS(true);

  return (
    <GestureDetector gesture={panGesture}>
      <View
        className="flex-1 bg-neutral-900"
        style={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom + 12 }}
      >
        <Pressable className="flex-1" onPress={Keyboard.dismiss}>
          {/* perplexity-home-header-animation 🔽 */}
          {/* Header row: BreathingIcon provides subtle pulsing animation to draw attention
          The breathing effect creates a gentle, non-intrusive visual cue */}
          <View className="flex-row px-5 items-center justify-between">
            <Pressable onPress={simulatePress}>
              <BreathingIcon />
            </Pressable>
            <LayoutGrid size={24} color="white" />
          </View>

          <View className="pt-40 items-center justify-center px-5">
            <Shimmer>
              <Shimmer.Mask
                background={<View className="flex-1 bg-[#D9D9DB]" />}
                overlay={
                  <Shimmer.Overlay
                    width={48}
                    overlayAngle={345}
                    repeatDelay={1500}
                    animation={{
                      type: "timing",
                      config: { duration: 4000 },
                    }}
                  >
                    <View
                      className="flex-1"
                      style={{
                        experimental_backgroundImage:
                          "linear-gradient(to right, transparent, #71717a, transparent)",
                      }}
                    />
                  </Shimmer.Overlay>
                }
              >
                <Text className="text-4xl text-black">perplexity</Text>
              </Shimmer.Mask>
            </Shimmer>
          </View>
          {/* perplexity-home-header-animation 🔼 */}
        </Pressable>
        {/* KeyboardStickyView maintains text input position relative to keyboard
        closed: Dynamic offset freezes input at keyboard-elevated position when modal opens
        opened: Platform-specific spacing (Android: 36px, iOS: 24px) accounts for
        different keyboard behaviors and safe area handling */}
        <KeyboardStickyView
          offset={{ closed: keyboardOffsetClosed, opened: Platform.OS === "android" ? 36 : 24 }}
        >
          <Pressable
            onPress={simulatePress}
            style={{ borderCurve: "continuous" }}
            className="mx-6 mt-auto -mb-12 bg-cyan-950 rounded-3xl border border-cyan-800/50 items-center"
          >
            <Text className="text-cyan-500 mt-3 mb-14">Sign In</Text>
          </Pressable>

          <View
            style={{ borderCurve: "continuous" }}
            className="mx-4 p-3 bg-neutral-800 rounded-3xl border border-neutral-700/50"
          >
            <TextInput
              ref={textInputRef}
              value={value}
              onChangeText={setValue}
              placeholder="Ask anything..."
              placeholderTextColor="#737373"
              selectionColor="#ffffff"
              multiline
              numberOfLines={5}
              className="text-lg text-neutral-50 pt-4"
            />

            <View className="flex-row justify-between mt-5">
              <View className="flex-row items-center gap-3">
                {/* perplexity-bottom-sheet-backdrop-animation 🔽 */}
                {/* Modal opening handler: Freezes text input position to prevent visual jump
                Calculation breakdown:
                - -maxKeyboardHeight: Moves input up by keyboard height (negative = upward)
                - + insets.bottom: Accounts for device safe area at bottom
                - Platform offset: Android needs -70px (larger keyboard), iOS needs -10px
                Result: Input stays visually frozen at its keyboard-elevated position
                200ms delay before dismiss: Allows offset calculation to complete before
                keyboard animation starts, ensuring smooth transition */}
                <Pressable
                  onPress={() => {
                    if (textInputRef.current?.isFocused()) {
                      setIsTextInputFocused(true);
                      setKeyboardOffsetClosed(
                        -maxKeyboardHeight + insets.bottom - (Platform.OS === "android" ? 60 : 10),
                      );
                      setTimeout(() => KeyboardController.dismiss(), 200);
                    }
                    setIsModalVisible(true);
                  }}
                  className="p-2 rounded-full bg-neutral-700 items-center justify-center"
                >
                  <Plus size={18} color="white" />
                </Pressable>
                {/* perplexity-bottom-sheet-backdrop-animation 🔼 */}
                <Pressable
                  onPress={simulatePress}
                  className="p-2 rounded-full bg-neutral-700 items-center justify-center"
                >
                  <Search size={18} color="white" />
                </Pressable>
              </View>

              <View className="flex-row items-center gap-3">
                <Pressable
                  onPress={simulatePress}
                  className="p-2 rounded-full bg-neutral-700 items-center justify-center"
                >
                  <Mic size={18} color="white" />
                </Pressable>
                <Pressable
                  onPress={simulatePress}
                  className="p-2 rounded-full bg-cyan-400 items-center justify-center"
                >
                  <AudioLines size={18} color="black" />
                </Pressable>
              </View>
            </View>
          </View>
        </KeyboardStickyView>
        {/* perplexity-bottom-sheet-backdrop-animation 🔽 */}
        <AddFileModal isVisible={isModalVisible} setIsVisible={setIsModalVisible} />
        {/* perplexity-bottom-sheet-backdrop-animation 🔼 */}
      </View>
    </GestureDetector>
  );
}

// perplexity-text-input-freeze-on-modal-open-animation 🔼
