import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/constants/colors";
import { APP_BRAND, AppAssets } from "@/constants/branding";

type AuthScreenProps = {
  children: React.ReactNode;
};

const FEATURE_PILLARS = [
  { icon: "shopping-bag" as const, label: "Marketplace" },
  { icon: "briefcase" as const, label: "Portfolios" },
  { icon: "file-text" as const, label: "Invoices & Tools" },
  { icon: "users" as const, label: "Community" },
];

/**
 * Premium, high-converting Auth Chrome with brand hero, feature pillars showcase,
 * and high-elevation card.
 */
export default function AuthScreen({ children }: AuthScreenProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        speed: 14,
        bounciness: 5,
      }),
    ]).start();
  }, [opacity, translateY]);

  return (
    <LinearGradient
      colors={["#F8FAFC", "#EEF2FF", "#E0E7FF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Top Brand Showcase Header */}
            <View style={styles.brandHero}>
              <LinearGradient
                colors={["#4A6CF7", "#7C3AED", "#38BDF8"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.logoGlowRing}
              >
                <View style={styles.logoInnerBox}>
                  <Image
                    source={AppAssets.logo}
                    style={styles.logoImage}
                    contentFit="contain"
                    transition={200}
                  />
                </View>
              </LinearGradient>

              <View style={styles.brandTitleRow}>
                <Text style={styles.brandName}>{APP_BRAND.name}</Text>
                <View style={styles.verifiedShield}>
                  <Feather name="shield" size={12} color="#FFFFFF" />
                </View>
              </View>

              <Text style={styles.brandTagline}>
                Connecting Needs, People & Skilled Professionals
              </Text>

              {/* Showcase Feature Pills */}
              <View style={styles.pillarsRow}>
                {FEATURE_PILLARS.map((item, index) => (
                  <View key={index} style={styles.pillarChip}>
                    <Feather name={item.icon} size={11} color="#4A6CF7" />
                    <Text style={styles.pillarText}>{item.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Elevated Auth Card */}
            <Animated.View
              style={[styles.card, { opacity, transform: [{ translateY }] }]}
            >
              {children}
            </Animated.View>

            {/* Trust & Security Footer */}
            <View style={styles.trustFooter}>
              <Feather name="lock" size={12} color="#64748B" />
              <Text style={styles.trustText}>
                Encrypted & Secure Peer-to-Peer Platform
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  screen: { flex: 1 },
  flex: { flex: 1 },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  brandHero: {
    alignItems: "center",
    marginBottom: 20,
  },
  logoGlowRing: {
    width: 76,
    height: 76,
    borderRadius: 24,
    padding: 3,
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#4A6CF7",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 14,
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
  },
  logoInnerBox: {
    width: "100%",
    height: "100%",
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  logoImage: {
    width: 50,
    height: 50,
  },
  brandTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  brandName: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: -0.5,
  },
  verifiedShield: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
  },
  brandTagline: {
    fontSize: 13,
    fontWeight: "500",
    color: "#475569",
    marginTop: 3,
    textAlign: "center",
  },
  pillarsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
    marginTop: 12,
  },
  pillarChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(226, 232, 240, 0.8)",
  },
  pillarText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#334155",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
  },
  trustFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 20,
  },
  trustText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#64748B",
  },
});
