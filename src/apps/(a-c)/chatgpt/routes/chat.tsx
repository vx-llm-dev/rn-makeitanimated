import React, { FC, useEffect } from "react";
import { Text, View } from "react-native";
import { Easing } from "react-native-reanimated";
import { useNavigation } from "expo-router";
import Shimmer from "@/src/shared/components/shimmer";

export const Chat: FC = () => {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
    });
  }, [navigation]);

  return (
    <View className="flex-1 bg-black">
      <View className="flex-1 p-6">
        <View className="w-56 h-10 rounded-full bg-neutral-900 mb-12 self-end" />
        <View className="p-5 rounded-xl border border-white/15 self-start items-start">
          {/* chatgpt-shimmer-text-animation 🔽 */}
          <Shimmer>
            <Shimmer.Mask
              background={<View className="flex-1 bg-[#525252]" />}
              overlay={
                <Shimmer.Overlay
                  width="100%"
                  animation={{
                    type: "timing",
                    config: { duration: 2000, easing: Easing.in(Easing.ease) },
                  }}
                >
                  <View
                    className="flex-1"
                    style={{
                      experimental_backgroundImage:
                        "linear-gradient(to right, transparent 0%, #ffffff 40%, #ffffff 60%, transparent 100%)",
                    }}
                  />
                </Shimmer.Overlay>
              }
            >
              <Text className="text-black text-base">Processing Image</Text>
            </Shimmer.Mask>
          </Shimmer>
          {/* chatgpt-shimmer-text-animation 🔼 */}
          <View className="w-[250px] h-3 rounded-full bg-neutral-900 mt-4 mb-2" />
          <View className="w-[250px] h-3 rounded-full bg-neutral-900 mb-2" />
          <View className="w-[200px] h-3 rounded-full bg-neutral-900 mb-2" />
        </View>
      </View>
      <View className="h-[110px] bg-neutral-900 rounded-t-3xl " />
    </View>
  );
};
