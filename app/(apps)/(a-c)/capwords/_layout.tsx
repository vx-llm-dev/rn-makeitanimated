import { Stack } from "expo-router";

export default function CapWordsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="words" />
      <Stack.Screen name="[id]" options={{ animation: "fade", animationDuration: 200 }} />
    </Stack>
  );
}
