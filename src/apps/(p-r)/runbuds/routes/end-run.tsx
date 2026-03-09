import { useCallback, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Play } from "lucide-react-native";
import { simulatePress } from "@/src/shared/lib/utils/simulate-press";
import { withUniwind } from "uniwind";
import { HoldToEndButton } from "../components/hold-to-end-button";

const StyledLinearGradient = withUniwind(LinearGradient);

const AVG_PACE_DISPLAY = "6:18";

export const EndRun = () => {
  const [demoKey, setDemoKey] = useState(0);

  const safeAreaInsets = useSafeAreaInsets();

  const handlePlayPausePress = useCallback(() => {
    simulatePress();
  }, []);

  const handleEndRun = () => {
    Alert.alert("End Run", "Your run has been ended.", [
      {
        text: "OK",
        onPress: () => {
          setDemoKey((prev) => prev + 1);
        },
      },
    ]);
  };

  return (
    <StyledLinearGradient
      colors={["#C92F1B", "#78180D"]}
      className="flex-1 px-8 justify-end"
      style={{ paddingBottom: safeAreaInsets.bottom + 24 }}
    >
      {/* Pace display section */}
      <View className="absolute top-0 left-0 right-0 h-1/2" pointerEvents="none">
        <View className="flex-1 justify-center items-center">
          <Text className="text-white text-7xl font-bold tracking-tight">{AVG_PACE_DISPLAY}</Text>
          <Text className="text-white text-xl mt-2 font-normal">avg pace</Text>
        </View>
      </View>

      {/* Play/Pause button */}
      <View className="absolute inset-0 items-center justify-center">
        <Pressable
          onPress={handlePlayPausePress}
          className="size-42 rounded-full bg-white items-center justify-center mb-8"
          style={{ borderCurve: "continuous" }}
        >
          <Play size={80} color="#DC2626" fill="#DC2626" strokeWidth={0} />
        </Pressable>
      </View>

      {/* runbuds-hold-to-end-run-button-animation 🔽 */}
      {/* key={demoKey}: remounts button on dismiss, resetting shared values for fresh hold state */}
      <HoldToEndButton key={demoKey} onEndRun={handleEndRun} />
      {/* runbuds-hold-to-end-run-button-animation 🔼 */}
    </StyledLinearGradient>
  );
};
