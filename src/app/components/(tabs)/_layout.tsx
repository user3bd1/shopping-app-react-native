import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../../context/ThemeContext";

export default function TabLayout() {
  const { isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const activeTint = isDark ? "#D0BCFF" : "#5B1D88";
  const inactiveTint = isDark ? "#9E95B0" : "#6E657A";
  const barBg = isDark ? "#121212" : "#ffffff";
  const borderColor = isDark ? "#3A2E54" : "#D8C8F0";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: activeTint,
        tabBarInactiveTintColor: inactiveTint,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
        tabBarItemStyle: {
          borderRadius: 50,
          marginHorizontal: 4,
          marginVertical: 4,
        },
        tabBarStyle: {
          position: "absolute",
          bottom: Math.max(insets.bottom, 60),
          left: 16,
          right: 16,

          backgroundColor: barBg,
          borderRadius: 50,
          borderWidth: 1.5,
          borderTopWidth: 1.5,
          borderColor,

          height: 64,
          paddingHorizontal: 6,
          paddingTop: 4,
          paddingBottom: 4,

          elevation: 6,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isDark ? 0.35 : 0.14,
          shadowRadius: 8,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={22}
              color={String(color)}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="wishList"
        options={{
          title: "Wishlist",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "heart" : "heart-outline"}
              size={22}
              color={String(color)}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "bag" : "bag-outline"}
              size={22}
              color={String(color)}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "person" : "person-outline"}
              size={22}
              color={String(color)}
            />
          ),
        }}
      />
    </Tabs>
  );
}
