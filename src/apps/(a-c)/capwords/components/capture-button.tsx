import { simulatePress } from "@/src/shared/lib/utils/simulate-press";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const CaptureButton = () => {
  const safeAreaInsets = useSafeAreaInsets();

  return (
    <Pressable
      onPress={simulatePress}
      className="absolute bottom-8 self-center"
      style={{
        bottom: safeAreaInsets.bottom + 32,
      }}
    >
      <View className="size-20 bg-white shadow-lg shadow-black/5 rounded-full items-center justify-center">
        {/* Multi-colored circular icon - camera aperture style */}
        <View className="size-16 relative overflow-hidden rounded-full">
          {/* Center white circle */}
          <View className="absolute inset-3 bg-white rounded-full z-10" />
          {/* Yellow segment (top-right) */}
          <View className="absolute top-0 right-0 w-8 h-8 bg-yellow-400" />
          {/* Pink segment (right) */}
          <View className="absolute top-1/2 right-0 w-8 h-8 bg-pink-300 -translate-y-4" />
          {/* Blue segment (bottom-right) */}
          <View className="absolute bottom-0 right-0 w-8 h-8 bg-blue-300" />
          {/* Green segment (bottom-left) */}
          <View className="absolute bottom-0 left-0 w-8 h-8 bg-green-300" />
          {/* Purple segment (left) */}
          <View className="absolute top-1/2 left-0 w-8 h-8 bg-purple-300 -translate-y-4" />
        </View>
      </View>
    </Pressable>
  );
};
