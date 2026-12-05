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

export default function PrivacyPolicyScreen() {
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
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.updatedText}>
          Last Updated: 2 December 2026{"\n"}Operated by: Algorisoft
          Technologies Pvt. Ltd.
        </Text>

        <Text style={styles.sectionTitle}>1. Introduction</Text>
        <Text style={styles.paragraph}>
          Welcome to NeedConnect. This Privacy Policy explains how Algorisoft
          Technologies Pvt. Ltd. (&quot;Company&quot;, &quot;we&quot;,
          &quot;our&quot; or &quot;us&quot;) collects, uses, stores and protects
          information when you access or use our website, mobile application and
          related services (collectively, the &quot;Platform&quot;).
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          NeedConnect connects customers who have service requirements with
          independent service providers who can submit quotations.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          We are committed to protecting your privacy and handling personal
          information responsibly in accordance with applicable Indian laws.
        </Text>

        <Text style={styles.sectionTitle}>2. Information We Collect</Text>
        <Text style={styles.paragraph}>
          We may collect the following information:
        </Text>

        <Text style={styles.subSectionTitle}>A. Personal Information</Text>
        <Text style={styles.bulletItem}>• Name</Text>
        <Text style={styles.bulletItem}>• Mobile number</Text>
        <Text style={styles.bulletItem}>• Email address</Text>

        <Text style={styles.subSectionTitle}>
          B. Account and Authentication Information
        </Text>
        <Text style={styles.bulletItem}>• OTP verification information</Text>
        <Text style={styles.bulletItem}>• Account registration details</Text>
        <Text style={styles.bulletItem}>
          • Login and authentication records
        </Text>

        <Text style={styles.subSectionTitle}>C. Customer Information</Text>
        <Text style={styles.bulletItem}>• Service requirements</Text>
        <Text style={styles.bulletItem}>• Requirement descriptions</Text>
        <Text style={styles.bulletItem}>
          • Uploaded photographs and attachments
        </Text>
        <Text style={styles.bulletItem}>
          • Service location or preferred service area
        </Text>

        <Text style={styles.subSectionTitle}>
          D. Service Provider Information
        </Text>
        <Text style={styles.bulletItem}>
          • Provider name and business details
        </Text>
        <Text style={styles.bulletItem}>• Contact information</Text>
        <Text style={styles.bulletItem}>• Service categories</Text>
        <Text style={styles.bulletItem}>• Business profile</Text>
        <Text style={styles.bulletItem}>
          • Portfolio photographs and descriptions
        </Text>
        <Text style={styles.bulletItem}>
          • Quotations submitted through the Platform
        </Text>

        <Text style={styles.subSectionTitle}>E. Technical Information</Text>
        <Text style={styles.paragraph}>Where collected, we may process:</Text>
        <Text style={styles.bulletItem}>• IP address</Text>
        <Text style={styles.bulletItem}>
          • Device and application information
        </Text>
        <Text style={styles.bulletItem}>• Browser information</Text>
        <Text style={styles.bulletItem}>
          • Usage and diagnostic information
        </Text>
        <Text style={styles.bulletItem}>• Security and access logs</Text>

        <Text style={styles.sectionTitle}>3. How We Use Your Information</Text>
        <Text style={styles.paragraph}>We use collected information to:</Text>
        <Text style={styles.bulletItem}>
          • Create and manage user accounts.
        </Text>
        <Text style={styles.bulletItem}>
          • Authenticate users through OTP verification.
        </Text>
        <Text style={styles.bulletItem}>
          • Allow customers to publish service requirements.
        </Text>
        <Text style={styles.bulletItem}>
          • Enable service providers to discover relevant requirements.
        </Text>
        <Text style={styles.bulletItem}>
          • Facilitate quotation submissions.
        </Text>
        <Text style={styles.bulletItem}>
          • Display provider profiles and portfolios.
        </Text>
        <Text style={styles.bulletItem}>
          • Send service-related notifications.
        </Text>
        <Text style={styles.bulletItem}>• Provide customer support.</Text>
        <Text style={styles.bulletItem}>
          • Prevent fraudulent activities and misuse.
        </Text>
        <Text style={styles.bulletItem}>
          • Maintain and improve Platform performance.
        </Text>
        <Text style={styles.bulletItem}>
          • Comply with applicable legal obligations.
        </Text>

        <Text style={styles.sectionTitle}>4. Sharing of Information</Text>
        <Text style={styles.paragraph}>
          We may share relevant information with:
        </Text>
        <Text style={styles.bulletItem}>
          • Service providers responding to customer requirements.
        </Text>
        <Text style={styles.bulletItem}>
          • Customers reviewing provider profiles and quotations.
        </Text>
        <Text style={styles.bulletItem}>
          • Hosting and technology service providers.
        </Text>
        <Text style={styles.bulletItem}>
          • OTP and notification service providers.
        </Text>
        <Text style={styles.bulletItem}>
          • Security and infrastructure service providers.
        </Text>
        <Text style={styles.bulletItem}>
          • Government authorities where legally required.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          Customer information may be made available to relevant service
          providers for responding to requirements. Users should avoid including
          unnecessary sensitive personal information in public or shared
          requirement descriptions.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          We do not sell personal information as a business practice.
        </Text>

        <Text style={styles.sectionTitle}>5. Location Information</Text>
        <Text style={styles.paragraph}>
          NeedConnect may collect location or service-area information provided
          by users to facilitate relevant customer-provider matching.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          The exact location information collected will depend on the
          functionality enabled in the Platform.
        </Text>

        <Text style={styles.sectionTitle}>6. Data Security</Text>
        <Text style={styles.paragraph}>
          We implement reasonable technical and organisational safeguards to
          protect information against unauthorized access, misuse, alteration,
          loss and disclosure.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          However, no internet-based platform can guarantee absolute security.
        </Text>

        <Text style={styles.sectionTitle}>7. Data Retention</Text>
        <Text style={styles.paragraph}>
          We retain information only for as long as necessary for the purposes
          described in this policy and as required by applicable law.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          Certain records may be retained for legal, regulatory, security or
          dispute-resolution purposes.
        </Text>

        <Text style={styles.sectionTitle}>8. Your Privacy Rights</Text>
        <Text style={styles.paragraph}>
          Subject to applicable law, users may request:
        </Text>
        <Text style={styles.bulletItem}>
          • Access to their personal information.
        </Text>
        <Text style={styles.bulletItem}>
          • Correction of inaccurate information.
        </Text>
        <Text style={styles.bulletItem}>
          • Erasure of personal information where applicable.
        </Text>
        <Text style={styles.bulletItem}>• Withdrawal of consent.</Text>
        <Text style={styles.bulletItem}>
          • Assistance with privacy-related complaints.
        </Text>

        <Text style={styles.sectionTitle}>9. Account Deletion</Text>
        <Text style={styles.paragraph}>
          Users may request deletion of their NeedConnect accounts through the
          account deletion functionality provided within the application or
          through the designated account deletion webpage.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          Personal information will be handled in accordance with applicable
          legal requirements, including any lawful retention obligations.
        </Text>

        <Text style={styles.sectionTitle}>10. Children&apos;s Privacy</Text>
        <Text style={styles.paragraph}>
          NeedConnect is intended for users aged 18 years and above.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          We do not knowingly design the Platform for children.
        </Text>

        <Text style={styles.sectionTitle}>11. Third-Party Services</Text>
        <Text style={styles.paragraph}>
          NeedConnect may use third-party technology providers for hosting, OTP
          verification, notifications, analytics and other operational
          requirements.
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          Such providers may process information according to their respective
          privacy terms and applicable contractual safeguards.
        </Text>

        <Text style={styles.sectionTitle}>
          12. Changes to This Privacy Policy
        </Text>
        <Text style={styles.paragraph}>
          We may update this Privacy Policy from time to time. Updated versions
          will be published on this page with a revised date.
        </Text>

        <Text style={styles.sectionTitle}>13. Contact Us</Text>
        <Text style={styles.paragraph}>
          For privacy-related questions or requests:
        </Text>
        <Text style={[styles.paragraph, styles.paragraphSpacing]}>
          Company: Algorisoft Technologies Pvt. Ltd.{"\n"}
          Platform: NeedConnect{"\n"}
          Email: [INSERT OFFICIAL PRIVACY EMAIL]{"\n"}
          Registered Office: [INSERT VERIFIED REGISTERED OFFICE ADDRESS]
          Platform: NeedConnect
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
  subSectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#2D3436",
    marginTop: 14,
    marginBottom: 6,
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
