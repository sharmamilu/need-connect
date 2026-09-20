import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";

export default function AuthHeader({ title, subtitle }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 18, alignItems: "center" },
  title: {
    fontSize: 21,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13.5,
    color: "#64748B",
    marginTop: 4,
    textAlign: "center",
    lineHeight: 19,
  },
});
