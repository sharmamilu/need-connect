import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Tabs } from "expo-router";
import { useEffect, useState } from "react";
import { DeviceEventEmitter, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/utils/AuthContext";
import { fetchAdminListings, fetchAdminPosts } from "@/utils/apiFunctions";
import AdminDashboard from "./admin";

export default function TabsLayout() {
  const { user } = useAuth();
  const isAdmin = (user as any)?.userRole === "admin";
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, Platform.OS === "ios" ? 20 : 10);
  const [badgeCount, setBadgeCount] = useState<number | undefined>(undefined);

  useEffect(() => {
    const getPendingCount = async () => {
      if (!isAdmin) {
        try {
          const isRead = await AsyncStorage.getItem("welcome_notif_read");
          setBadgeCount(isRead === "true" ? undefined : 1);
        } catch {
          setBadgeCount(1);
        }
        return;
      }

      try {
        const [postsRes, listingsRes] = await Promise.all([
          fetchAdminPosts({ status: "pending", limit: 1 }),
          fetchAdminListings({ status: "pending", limit: 1 }),
        ]);
        const postCount = postsRes.data?.count ?? postsRes.data?.pagination?.total ?? (postsRes.data?.data?.length || 0);
        const listingCount = listingsRes.data?.count ?? listingsRes.data?.pagination?.total ?? (listingsRes.data?.data?.length || 0);
        const total = postCount + listingCount;
        setBadgeCount(total > 0 ? total : undefined);
      } catch (err: any) {
        if (err?.response?.status !== 401) {
          console.log("Error fetching badge count:", err);
        }
      }
    };

    getPendingCount();
    const interval = setInterval(getPendingCount, 30000);
    const sub = DeviceEventEmitter.addListener("NotificationRefresh", getPendingCount);
    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, [isAdmin]);

  if (isAdmin) {
    return (
      <ProtectedRoute>
        <AdminDashboard />
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: "#4A6CF7",
          tabBarInactiveTintColor: "#94A3B8",
          tabBarHideOnKeyboard: true,
          tabBarStyle: {
            backgroundColor: "#FFFFFF",
            borderTopWidth: 1,
            borderTopColor: "#E2E8F0",
            height: 60 + bottomInset,
            paddingBottom: bottomInset,
            paddingTop: 8,
            elevation: 8,
            shadowColor: "#0F172A",
            shadowOffset: { width: 0, height: -3 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
          },
          tabBarLabelStyle: {
            fontSize: 11.5,
            fontWeight: "600",
            marginTop: 2,
          },
          tabBarItemStyle: {
            paddingVertical: 2,
          },
        }}
      >
        {/* 1. Home Tab */}
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            href: isAdmin ? null : undefined,
            tabBarIcon: ({ color, size }) => (
              <Feather name="home" size={22} color={color} />
            ),
          }}
        />

        {/* 2. Explore Tab */}
        <Tabs.Screen
          name="explore"
          options={{
            title: "Explore",
            href: isAdmin ? null : undefined,
            tabBarIcon: ({ color, size }) => (
              <Feather name="compass" size={22} color={color} />
            ),
          }}
        />

        {/* 3. Listings Tab */}
        <Tabs.Screen
          name="listings"
          options={{
            title: "Listings",
            href: isAdmin ? null : undefined,
            tabBarIcon: ({ color, size }) => (
              <Feather name="shopping-bag" size={22} color={color} />
            ),
          }}
        />

        {/* 4. Portfolio Tab */}
        <Tabs.Screen
          name="portfolio"
          options={{
            title: "Portfolio",
            href: isAdmin ? null : undefined,
            tabBarIcon: ({ color, size }) => (
              <Feather name="briefcase" size={22} color={color} />
            ),
          }}
        />

        {/* 5. Profile Tab */}
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            href: isAdmin ? null : undefined,
            tabBarIcon: ({ color, size }) => (
              <Feather name="user" size={22} color={color} />
            ),
          }}
        />

        {/* Hidden from bottom bar: Utilities */}
        <Tabs.Screen
          name="utilities"
          options={{
            tabBarItemStyle: { display: "none" },
          }}
        />

        {/* Hidden from bottom bar: Notifications (accessed via top header & badge) */}
        <Tabs.Screen
          name="notifications"
          options={{
            tabBarItemStyle: { display: "none" },
          }}
        />

        {/* Hidden from bottom bar: Admin (accessed via profile & top header) */}
        <Tabs.Screen
          name="admin"
          options={{
            tabBarItemStyle: { display: "none" },
          }}
        />
      </Tabs>
    </ProtectedRoute>
  );
}
