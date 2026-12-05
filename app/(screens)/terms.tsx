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

export default function TermsScreen() {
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
        <Text style={styles.headerTitle}>Customer User Agreement</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.updatedText}>Last Updated: 2 December 2026</Text>

        <Text style={styles.sectionTitle}>1. Agreement</Text>
        <Text style={styles.paragraph}>
          This User Agreement applies to customers registering and using
          NeedConnect.
        </Text>

        <Text style={styles.sectionTitle}>2. Account Registration</Text>
        <Text style={styles.paragraph}>
          Customers must provide accurate names, mobile numbers and other
          requested details.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          OTP verification may be required to access the Platform.
        </Text>

        <Text style={styles.sectionTitle}>3. Publishing Requirements</Text>
        <Text style={styles.paragraph}>
          Customers may publish service requirements containing descriptions,
          photographs, location and other relevant information.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          Customers are responsible for ensuring that submitted information is
          accurate and lawful.
        </Text>

        <Text style={styles.sectionTitle}>4. Information Visibility</Text>
        <Text style={styles.paragraph}>
          Relevant requirement details may be shared with service providers to
          facilitate quotation submissions.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          Customers should not upload unnecessary confidential or sensitive
          personal information.
        </Text>

        <Text style={styles.sectionTitle}>5. Quotations</Text>
        <Text style={styles.paragraph}>
          Customers may receive quotations from independent service providers.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          Customers are responsible for comparing quotations and checking
          provider suitability before proceeding.
        </Text>

        <Text style={styles.sectionTitle}>6. Service Agreements</Text>
        <Text style={styles.paragraph}>
          Any service contract, price, advance, payment or delivery arrangement
          is independently agreed between the customer and selected provider.
        </Text>

        <Text style={styles.sectionTitle}>7. Customer Conduct</Text>
        <Text style={styles.paragraph}>Customers must not:</Text>
        <Text style={styles.bulletItem}>• Publish fake requirements.</Text>
        <Text style={styles.bulletItem}>• Harass service providers.</Text>
        <Text style={styles.bulletItem}>• Share misleading information.</Text>
        <Text style={styles.bulletItem}>
          • Misuse provider contact details.
        </Text>
        <Text style={styles.bulletItem}>• Upload illegal content.</Text>
        <Text style={styles.bulletItem}>
          • Attempt to disrupt the Platform.
        </Text>

        <Text style={styles.sectionTitle}>8. Complaints</Text>
        <Text style={styles.paragraph}>
          Customers may report suspicious activities, misleading quotations,
          abusive conduct or other violations through the NeedConnect grievance
          mechanism.
        </Text>

        <Text style={styles.sectionTitle}>9. Account Deletion</Text>
        <Text style={styles.paragraph}>
          Customers may request account deletion through the available account
          deletion facility, subject to applicable law.
        </Text>

        <Text style={styles.sectionTitle}>10. Acceptance</Text>
        <Text style={styles.paragraph}>
          By using NeedConnect as a customer, you agree to this User Agreement
          and the applicable Terms &amp; Conditions and Privacy Policy.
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
