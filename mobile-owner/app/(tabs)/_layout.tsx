import { useEffect } from "react";
import { Tabs, router } from "expo-router";
import { Text } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { colors } from "../../lib/theme";
import { useAuthStore } from "../../store/auth";
import { api } from "../../lib/api";
import type { OwnerOrderRow } from "../../types";

function TabIcon({ symbol, focused }: { symbol: string; focused: boolean }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{symbol}</Text>;
}

export default function TabsLayout() {
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    // This app has no guest mode — every tab assumes an authenticated owner.
    // Catches any sign-out path that doesn't explicitly navigate away, e.g.
    // the API client's own 401 interceptor.
    if (!user) {
      router.replace("/(auth)/sign-in");
    }
  }, [user]);

  // Same queryKey as the Orders tab and the root layout's badge watcher —
  // shares cache, no extra fetching. This is the Instagram-style count
  // right on the tab icon itself, versus the app-icon badge which is the
  // "before you even open the app" version of the same number.
  const ordersQuery = useQuery({
    queryKey: ["ownerOrders"],
    queryFn: async () => (await api.get<OwnerOrderRow[]>("/order/my-orders")).data,
    enabled: !!user,
    refetchInterval: 15_000,
  });
  const pendingCount = (ordersQuery.data ?? []).filter((o) => o.shopOrders.status === "pending").length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ focused }) => <TabIcon symbol="📊" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
          tabBarIcon: ({ focused }) => <TabIcon symbol="🧾" focused={focused} />,
          tabBarBadge: pendingCount > 0 ? pendingCount : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.danger },
        }}
      />
      <Tabs.Screen
        name="menu"
        options={{
          title: "Products",
          tabBarIcon: ({ focused }) => <TabIcon symbol="🛒" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: "Shop",
          tabBarIcon: ({ focused }) => <TabIcon symbol="🏪" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
