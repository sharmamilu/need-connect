import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/theme";

type HomeHeaderProps = {
  user?: any;
  profile?: any;
  onPressCreatePost?: () => void;
};

/** Unified non-redundant Home Hero Card with integrated composer trigger. */
export default function HomeHeader({
  user,
  profile,
  onPressCreatePost,
}: HomeHeaderProps) {
  const router = useRouter();
  const avatarUri = profile?.profilePhoto || user?.avatar;
  const nameInitial =
    user?.name?.charAt(0).toUpperCase() ||
    profile?.name?.charAt(0).toUpperCase() ||
    "";

  // Dynamic warm greeting & icon based on time of day
  const getGreetingData = () => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return { text: "Good morning", icon: "sun" as const, color: "#EA580C" };
    }
    if (hour < 17) {
      return { text: "Good afternoon", icon: "sun" as const, color: "#D97706" };
    }
    return { text: "Good evening", icon: "moon" as const, color: "#6366F1" };
  };

  const greeting = getGreetingData();
  const displayName = user?.name || profile?.name || "Professional";

  return (
    <LinearGradient
      colors={["#FFFFFF", "#F8FAFC", "#EEF2F6"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.headerGradient}
    >
      {/* Top Profile & Header Row */}
      <View style={styles.topRow}>
        <TouchableOpacity
          style={styles.profileBtn}
          onPress={() => router.push("/profile")}
          activeOpacity={0.8}
        >
          {/* Multi-layered Glowing Gradient Avatar Ring */}
          <LinearGradient
            colors={["#4A6CF7", "#7C3AED", "#38BDF8"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarGlowRing}
          >
            <View style={styles.avatarInnerContainer}>
              {avatarUri ? (
                <Image
                  source={{ uri: avatarUri }}
                  style={styles.avatar}
                  contentFit="cover"
                  transition={200}
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  {nameInitial ? (
                    <Text style={styles.initialText}>{nameInitial}</Text>
                  ) : (
                    <Feather name="user" size={18} color="#4A6CF7" />
                  )}
                </View>
              )}
            </View>
            <View style={styles.onlineBadge} />
          </LinearGradient>

          <View style={styles.welcomeInfo}>
            <View style={styles.greetingRow}>
              <View style={styles.greetingPill}>
                <Feather name={greeting.icon} size={11} color={greeting.color} />
                <Text style={[styles.welcomeSub, { color: greeting.color }]}>
                  {greeting.text}
                </Text>
              </View>
            </View>

            <View style={styles.nameRow}>
              <Text style={styles.welcomeName} numberOfLines={1}>
                {displayName}
              </Text>
              <View style={styles.verifiedChip}>
                <Feather name="check" size={9} color="#fff" />
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* Right Actions: Admin, Notifications & Direct Post Trigger */}
        <View style={styles.rightActions}>
          {user?.userRole === "admin" && (
            <TouchableOpacity
              style={styles.elevatedButton}
              onPress={() => router.push("/admin" as any)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="Admin Panel"
            >
              <Feather name="shield" size={17} color="#4A6CF7" />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.elevatedButton}
            onPress={() => router.push("/notifications")}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
          >
            <Feather name="bell" size={17} color="#1E293B" />
            <View style={styles.notifBadgeDot} />
          </TouchableOpacity>

          {onPressCreatePost && (
            <TouchableOpacity
              style={styles.postPillButton}
              onPress={onPressCreatePost}
              activeOpacity={0.85}
            >
              <Feather name="plus" size={15} color="#fff" />
              <Text style={styles.postPillText}>Post</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Integrated Quick-Share Composer Bar (No Duplicate Avatar!) */}
      {onPressCreatePost && (
        <TouchableOpacity
          style={styles.composerBar}
          onPress={onPressCreatePost}
          activeOpacity={0.8}
        >
          <View style={styles.composerTextGroup}>
            <Feather name="edit-3" size={14} color="#94A3B8" />
            <Text style={styles.composerPlaceholder}>
              Share a thought, project, or opportunity...
            </Text>
          </View>

          <View style={styles.mediaIconBadge}>
            <Feather name="image" size={15} color="#10B981" />
          </View>
        </TouchableOpacity>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  headerGradient: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderRadius: 22,
    marginBottom: 12,
    marginTop: 4,
    borderWidth: 1,
    borderColor: "rgba(226, 232, 240, 0.85)",
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
      default: {},
    }),
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  profileBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    marginRight: 10,
  },
  avatarGlowRing: {
    position: "relative",
    width: 46,
    height: 46,
    borderRadius: 23,
    padding: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInnerContainer: {
    width: "100%",
    height: "100%",
    borderRadius: 21,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: 21,
    backgroundColor: "#E2E8F0",
  },
  avatarPlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: 21,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  initialText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "800",
  },
  onlineBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: "#10B981",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  welcomeInfo: {
    flex: 1,
    justifyContent: "center",
  },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  greetingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(226, 232, 240, 0.7)",
  },
  welcomeSub: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  welcomeName: {
    fontSize: 15.5,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  verifiedChip: {
    width: 13,
    height: 13,
    borderRadius: 6.5,
    backgroundColor: "#3B82F6",
    alignItems: "center",
    justifyContent: "center",
  },
  rightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  elevatedButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.2,
    borderColor: "#E2E8F0",
    position: "relative",
  },
  notifBadgeDot: {
    position: "absolute",
    top: 7,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#EF4444",
  },
  postPillButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#4A6CF7",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 19,
  },
  postPillText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  composerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(226, 232, 240, 0.9)",
  },
  composerTextGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  composerPlaceholder: {
    fontSize: 13,
    color: "#94A3B8",
    fontWeight: "500",
  },
  mediaIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#DCFCE7",
  },
});
