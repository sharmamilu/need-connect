import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CommunityGuidelinesScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Community Guidelines</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.updatedText}>Last Updated: 2 December 2026</Text>

        <Text style={styles.sectionTitle}>1. Our Community</Text>
        <Text style={styles.paragraph}>
          NeedConnect aims to provide a reliable environment for customers and
          service providers to connect professionally.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          All users are expected to act honestly and respectfully.
        </Text>

        <Text style={styles.sectionTitle}>2. Genuine Profiles</Text>
        <Text style={styles.paragraph}>
          Users must maintain accurate names, contact details and business
          information.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          Impersonation and fake profiles are prohibited.
        </Text>

        <Text style={styles.sectionTitle}>
          3. Honest Requirements and Quotations
        </Text>
        <Text style={styles.paragraph}>
          Customers must publish genuine requirements.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          Providers must submit accurate quotations and avoid misleading claims.
        </Text>

        <Text style={styles.sectionTitle}>4. Respectful Communication</Text>
        <Text style={styles.paragraph}>
          Harassment, threats, abusive language, stalking and intimidation are
          prohibited.
        </Text>

        <Text style={styles.sectionTitle}>
          5. Privacy and Personal Information
        </Text>
        <Text style={styles.paragraph}>
          Users must not misuse, publish or distribute another person&apos;s
          personal information without appropriate legal authority.
        </Text>

        <Text style={styles.sectionTitle}>6. Prohibited Content</Text>
        <Text style={styles.paragraph}>Users must not upload:</Text>
        <Text style={styles.bulletItem}>• Illegal material.</Text>
        <Text style={styles.bulletItem}>• Malware or malicious files.</Text>
        <Text style={styles.bulletItem}>
          • Copyright-infringing content without authorization.
        </Text>
        <Text style={styles.bulletItem}>• Fraudulent advertisements.</Text>
        <Text style={styles.bulletItem}>
          • Exploitative or abusive material.
        </Text>
        <Text style={styles.bulletItem}>
          • Unlawfully obtained personal information.
        </Text>

        <Text style={styles.sectionTitle}>7. Platform Security</Text>
        <Text style={styles.paragraph}>
          Users must not attempt to hack, disrupt, manipulate or gain
          unauthorized access to NeedConnect.
        </Text>

        <Text style={styles.sectionTitle}>8. Reporting Violations</Text>
        <Text style={styles.paragraph}>
          Users may report suspicious accounts, fraudulent quotations, abusive
          conduct and other violations through the grievance mechanism.
        </Text>

        <Text style={styles.sectionTitle}>9. Enforcement</Text>
        <Text style={styles.paragraph}>
          Depending on the nature and severity of a violation, NeedConnect may
          remove content, issue warnings, restrict functionality, suspend
          accounts or terminate access, subject to applicable law.
        </Text>

        <Text style={styles.sectionTitle}>10. Our Commitment</Text>
        <Text style={styles.paragraph}>
          We aim to maintain a professional, transparent and trustworthy
          platform for customers and service providers.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2D3436",
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  updatedText: {
    fontSize: 13,
    color: "#888",
    marginBottom: 20,
    fontStyle: "italic",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
    marginTop: 24,
    marginBottom: 10,
  },
  paragraph: {
    fontSize: 15,
    color: "#555",
    lineHeight: 24,
  },
  paragraphSpacing: {
    marginTop: 10,
  },
  bulletItem: {
    fontSize: 15,
    color: "#555",
    lineHeight: 24,
    paddingLeft: 10,
  },
});
