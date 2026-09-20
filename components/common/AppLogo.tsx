import React from "react";
import {
  View,
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
  ImageStyle,
  TextStyle,
} from "react-native";
import { Image, ImageContentFit } from "expo-image";
import { APP_BRAND, AppAssets } from "../../constants/branding";
import { colors } from "../../constants/colors";

interface AppLogoProps {
  size?: number;
  showName?: boolean;
  showTagline?: boolean;
  contentFit?: ImageContentFit;
  containerStyle?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  nameStyle?: StyleProp<TextStyle>;
  taglineStyle?: StyleProp<TextStyle>;
}

export function AppLogo({
  size = 48,
  showName = false,
  showTagline = false,
  contentFit = "contain",
  containerStyle,
  imageStyle,
  nameStyle,
  taglineStyle,
}: AppLogoProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      <Image
        source={AppAssets.logo}
        style={[{ width: size, height: size }, imageStyle]}
        contentFit={contentFit}
      />
      {showName && (
        <Text style={[styles.name, nameStyle]}>{APP_BRAND.name}</Text>
      )}
      {showTagline && (
        <Text style={[styles.tagline, taglineStyle]}>{APP_BRAND.tagline}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.primary,
    letterSpacing: 0.5,
    marginTop: 8,
  },
  tagline: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
    marginTop: 2,
    letterSpacing: 0.3,
  },
});

export default AppLogo;
