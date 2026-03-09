import { FC } from "react";
import { View, Pressable, Platform } from "react-native";
import { AppText } from "../../app-text";
import { fireHaptic } from "../../../lib/utils/fire-haptic";
import { useWarmUpBrowser } from "../../../lib/hooks/use-warm-up-browser";
import { WEBSITE_URL } from "../../../lib/constants/links";
import { WebBrowserPresentationStyle } from "expo-web-browser";
import * as WebBrowser from "expo-web-browser";

export const GetCode: FC = () => {
  useWarmUpBrowser();

  const href = Platform.OS === "ios" ? `${WEBSITE_URL}/pricing` : WEBSITE_URL;
  const label = Platform.OS === "ios" ? "Get code" : "Visit website";

  return (
    <Pressable
      onPress={() => {
        fireHaptic();
        WebBrowser.openBrowserAsync(href, {
          presentationStyle: WebBrowserPresentationStyle.FORM_SHEET,
        });
      }}
    >
      <View className="flex-row gap-1 items-baseline">
        <AppText className="text-lg">{label}</AppText>
        <View className="size-2 rounded-full bg-brand translate-y-0.5" />
      </View>
    </Pressable>
  );
};
