import { Stack } from "expo-router";

export default function LayoutPremium() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: "#FFFFFF",
        },
      }}
    />
  );
}