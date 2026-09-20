import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Portfolio } from "@/types/portfolio";
import { CountryData, fetchCountries } from "@/utils/countryHelper";
import { AppAssets } from "@/constants/branding";
import CountryCodePicker from "./CountryCodePicker";

type Props = {
  data: Portfolio;
  onChange: (data: Portfolio) => void;
  mode: "create" | "edit" | "view";
};

export default function ProfileSection({ data, onChange, mode }: Props) {
  const editable = mode !== "view";
  const [nameFocused, setNameFocused] = useState(false);
  const [professionFocused, setProfessionFocused] = useState(false);
  const [bioFocused, setBioFocused] = useState(false);
  const [contactFocused, setContactFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<CountryData>({
    name: "United States",
    code: data.contact?.countryCode || "+1",
    flag: "🇺🇸",
    cca2: "US",
  });

  // Sync selected country and ensure data.contact.countryCode is set
  useEffect(() => {
    const syncCountryData = async () => {
      const currentCode = data.contact?.countryCode;

      if (!currentCode && selectedCountry.code) {
        onChange({
          ...data,
          contact: { ...data.contact, countryCode: selectedCountry.code },
        });
      }

      if (currentCode && currentCode !== selectedCountry.code) {
        setSelectedCountry((prev) => ({ ...prev, code: currentCode }));
      }

      if (editable) {
        const countries = await fetchCountries();
        const codeToMatch = currentCode || selectedCountry.code || "+1";
        const found = countries.find((c) => c.code === codeToMatch);
        if (found) {
          setSelectedCountry(found);
        }
      }
    };

    syncCountryData();
  }, [data.contact?.countryCode]);

  const pickImage = async () => {
    if (!editable) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "We need access to your photo library to update your avatar.",
      );
      return;
    }

    Alert.alert("Update Profile Photo", "Choose a photo source", [
      {
        text: "Take Photo",
        onPress: async () => {
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
          if (!result.canceled) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onChange({ ...data, profilePhoto: { uri: result.assets[0].uri } });
          }
        },
      },
      {
        text: "Choose from Library",
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
          if (!result.canceled) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onChange({ ...data, profilePhoto: { uri: result.assets[0].uri } });
          }
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const getLocation = async () => {
    if (!editable) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLocationLoading(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Location access is required to automatically detect your area.",
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (address.length > 0) {
        const addr = address[0];
        const locationStr = `${addr.city || addr.district || ""}, ${addr.region || addr.country || ""}`.replace(/^, /, "");
        onChange({ ...data, location: locationStr });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      Alert.alert(
        "Location Error",
        "Could not detect location. Please type your city manually.",
      );
    } finally {
      setLocationLoading(false);
    }
  };

  const toggleAvailability = () => {
    if (!editable) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onChange({
      ...data,
      isAvailable: data.isAvailable === false ? true : false,
    });
  };

  // ================= VIEW MODE =================
  if (mode === "view") {
    const isAvailable = data.isAvailable !== false;
    return (
      <View style={styles.viewCard}>
        {/* Dynamic Dual-Tone Gradient Cover Banner */}
        <LinearGradient
          colors={["#4A6CF7", "#7C3AED", "#38BDF8"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.bannerGradient}
        >
          <View style={styles.bannerOverlay}>
            {/* Availability Status Badge */}
            <View
              style={[
                styles.availPill,
                { backgroundColor: isAvailable ? "rgba(16, 185, 129, 0.9)" : "rgba(100, 116, 139, 0.9)" },
              ]}
            >
              <View style={[styles.availDot, { backgroundColor: isAvailable ? "#A7F3D0" : "#CBD5E1" }]} />
              <Text style={styles.availText}>
                {isAvailable ? "Available for Hire" : "Currently Busy"}
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.viewContent}>
          {/* Avatar with Elevation Ring */}
          <View style={styles.avatarBorder}>
            <Image
              source={
                data.profilePhoto
                  ? typeof data.profilePhoto === "string"
                    ? { uri: data.profilePhoto }
                    : { uri: data.profilePhoto.uri }
                  : AppAssets.logo
              }
              style={styles.viewAvatar}
            />
          </View>

          {/* Name & Profession */}
          <Text style={styles.viewName}>{data.name || "Professional"}</Text>
          <View style={styles.viewBadge}>
            <Feather name="award" size={14} color="#4A6CF7" />
            <Text style={styles.viewProfession}>
              {data.profession || "Specialist / Professional"}
            </Text>
          </View>

          {/* Location Badge */}
          {data.location ? (
            <View style={styles.viewLocationBadge}>
              <Feather name="map-pin" size={13} color="#64748B" />
              <Text style={styles.viewLocationText}>{data.location}</Text>
            </View>
          ) : null}

          {/* Quick Stats Grid */}
          <View style={styles.statsBar}>
            <TouchableOpacity
              style={styles.statItem}
              onPress={() =>
                router.push({
                  pathname: "/user-reviews" as any,
                  params: {
                    userId: data.userId || data._id || (data as any).id,
                    userName: data.name,
                  },
                })
              }
            >
              <View style={styles.statIconRow}>
                <Ionicons name="star" size={15} color="#FFB800" />
                <Text style={styles.statValue}>{data.rating ? data.rating.toFixed(1) : "New"}</Text>
              </View>
              <Text style={styles.statLabel}>
                {data.reviewCount ? `${data.reviewCount} Reviews` : "Rating"}
              </Text>
            </TouchableOpacity>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {data.experience ? `${data.experience}` : "5+ Yrs"}
              </Text>
              <Text style={styles.statLabel}>Experience</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {data.hourlyRate ? `$${data.hourlyRate}/hr` : "Flexible"}
              </Text>
              <Text style={styles.statLabel}>Rate</Text>
            </View>
          </View>

          {/* Bio Section */}
          <View style={styles.bioBox}>
            <Text style={styles.bioHeading}>About & Expertise</Text>
            <Text style={styles.viewBio}>
              {data.bio || "No bio added yet. Ready to collaborate and deliver high-quality work!"}
            </Text>
          </View>

          {/* Contact Direct Actions */}
          <View style={styles.viewContactGrid}>
            {data.contact?.phone ? (
              <TouchableOpacity
                style={styles.viewContactItem}
                activeOpacity={0.7}
                onPress={() => {
                  const phoneUrl = `tel:${data.contact?.countryCode || ""}${data.contact?.phone}`;
                  Linking.openURL(phoneUrl).catch(() => {});
                }}
              >
                <View style={styles.contactIconCircle}>
                  <Feather name="phone-call" size={16} color="#4A6CF7" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactTypeLabel}>Phone</Text>
                  <Text style={styles.viewContactText}>
                    {data.contact?.countryCode ? `${data.contact.countryCode} ` : ""}
                    {data.contact?.phone}
                  </Text>
                </View>
                <Feather name="arrow-up-right" size={15} color="#94A3B8" />
              </TouchableOpacity>
            ) : null}

            {data.email ? (
              <TouchableOpacity
                style={styles.viewContactItem}
                activeOpacity={0.7}
                onPress={() => {
                  Linking.openURL(`mailto:${data.email}`).catch(() => {});
                }}
              >
                <View style={styles.contactIconCircle}>
                  <Feather name="mail" size={16} color="#4A6CF7" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactTypeLabel}>Email</Text>
                  <Text style={styles.viewContactText}>{data.email}</Text>
                </View>
                <Feather name="arrow-up-right" size={15} color="#94A3B8" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>
    );
  }

  // ================= EDIT / CREATE MODE =================
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header with Title and Cancel/Back */}
        <View style={styles.editHeader}>
          <View>
            <Text style={styles.editTitle}>
              {mode === "create" ? "Build Your Portfolio" : "Edit Profile"}
            </Text>
            <Text style={styles.editSubtitle}>
              Showcase your skills to clients and peers
            </Text>
          </View>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Feather name="x" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* Profile Photo Section with Camera Badge */}
        <View style={styles.photoContainer}>
          <TouchableOpacity
            disabled={!editable}
            style={styles.photoWrapper}
            activeOpacity={0.75}
            onPress={pickImage}
          >
            <Image
              source={
                data.profilePhoto
                  ? typeof data.profilePhoto === "string"
                    ? { uri: data.profilePhoto }
                    : { uri: data.profilePhoto.uri }
                  : AppAssets.logo
              }
              style={styles.avatar}
            />
            {editable && (
              <View style={styles.uploadOverlay}>
                <Feather name="camera" size={22} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>
          {editable && (
            <TouchableOpacity onPress={pickImage} activeOpacity={0.7}>
              <Text style={styles.photoHint}>Tap to change avatar</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Availability Toggle */}
        <TouchableOpacity
          style={styles.availToggleCard}
          activeOpacity={0.8}
          onPress={toggleAvailability}
        >
          <View style={styles.availToggleLeft}>
            <View
              style={[
                styles.availToggleDot,
                { backgroundColor: data.isAvailable !== false ? "#10B981" : "#94A3B8" },
              ]}
            />
            <View>
              <Text style={styles.availToggleTitle}>
                {data.isAvailable !== false ? "Available for New Projects" : "Currently Unavailable"}
              </Text>
              <Text style={styles.availToggleSubtitle}>
                {data.isAvailable !== false
                  ? "Clients can reach out to hire you"
                  : "Profile will show as busy"}
              </Text>
            </View>
          </View>
          <Feather
            name={data.isAvailable !== false ? "check-circle" : "circle"}
            size={20}
            color={data.isAvailable !== false ? "#10B981" : "#94A3B8"}
          />
        </TouchableOpacity>

        {/* Name Input */}
        <View style={styles.fieldLabelContainer}>
          <Text style={styles.fieldLabel}>
            Full Name <Text style={{ color: "#EF4444" }}>*</Text>
          </Text>
        </View>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="e.g. Milan Sharma"
            placeholderTextColor="#94A3B8"
            value={data.name}
            editable={editable}
            onChangeText={(name) => onChange({ ...data, name })}
            style={[styles.input, nameFocused && styles.inputFocused]}
            onFocus={() => setNameFocused(true)}
            onBlur={() => setNameFocused(false)}
          />
          <Feather
            name="user"
            size={18}
            color={nameFocused ? "#4A6CF7" : "#94A3B8"}
            style={styles.inputIcon}
          />
        </View>

        {/* Profession Input */}
        <View style={styles.fieldLabelContainer}>
          <Text style={styles.fieldLabel}>
            Profession / Specialty <Text style={{ color: "#EF4444" }}>*</Text>
          </Text>
        </View>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="e.g., Full Stack Engineer, Interior Designer"
            placeholderTextColor="#94A3B8"
            value={data.profession}
            editable={editable}
            onChangeText={(profession) => onChange({ ...data, profession })}
            style={[styles.input, professionFocused && styles.inputFocused]}
            onFocus={() => setProfessionFocused(true)}
            onBlur={() => setProfessionFocused(false)}
          />
          <Feather
            name="briefcase"
            size={18}
            color={professionFocused ? "#4A6CF7" : "#94A3B8"}
            style={styles.inputIcon}
          />
        </View>

        {/* Location Input with Auto-detect button */}
        <View style={styles.fieldLabelContainer}>
          <Text style={styles.fieldLabel}>
            Location <Text style={{ color: "#EF4444" }}>*</Text>
          </Text>
        </View>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="City, State / Region"
            placeholderTextColor="#94A3B8"
            value={data.location || ""}
            editable={editable}
            onChangeText={(location) => onChange({ ...data, location })}
            style={[styles.input, { paddingRight: 50 }]}
          />
          <Feather
            name="map-pin"
            size={18}
            color={data.location ? "#4A6CF7" : "#94A3B8"}
            style={styles.inputIcon}
          />
          {editable && (
            <TouchableOpacity
              style={styles.locationButton}
              onPress={getLocation}
              disabled={locationLoading}
              activeOpacity={0.7}
            >
              {locationLoading ? (
                <ActivityIndicator size="small" color="#4A6CF7" />
              ) : (
                <Feather name="crosshair" size={18} color="#4A6CF7" />
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Phone Number Input */}
        <View style={styles.fieldLabelContainer}>
          <Text style={styles.fieldLabel}>
            Phone Number <Text style={{ color: "#EF4444" }}>*</Text>
          </Text>
        </View>
        <View style={styles.phoneInputRow}>
          <TouchableOpacity
            style={styles.countryPickerButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setPickerVisible(true);
            }}
            disabled={!editable}
            activeOpacity={0.7}
          >
            <Text style={styles.countryFlag}>{selectedCountry.flag}</Text>
            <Text style={styles.countryCodeText}>{selectedCountry.code}</Text>
            <Feather name="chevron-down" size={14} color="#64748B" />
          </TouchableOpacity>
          <View style={[styles.inputContainer, { flex: 1, marginBottom: 0 }]}>
            <TextInput
              placeholder="123 456 7890"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={data.contact?.phone || ""}
              editable={editable}
              onChangeText={(phone) =>
                onChange({
                  ...data,
                  contact: {
                    ...data.contact,
                    countryCode: selectedCountry.code,
                    phone,
                  },
                })
              }
              style={[
                styles.input,
                styles.phoneInput,
                contactFocused && styles.inputFocused,
              ]}
              onFocus={() => setContactFocused(true)}
              onBlur={() => setContactFocused(false)}
            />
            <Feather
              name="phone"
              size={18}
              color={contactFocused ? "#4A6CF7" : "#94A3B8"}
              style={styles.inputIcon}
            />
          </View>
        </View>
        {!data.contact?.phone && (
          <Text style={styles.errorHint}>* Contact number is required</Text>
        )}

        {/* Email Address */}
        <View style={styles.fieldLabelContainer}>
          <Text style={styles.fieldLabel}>Email Address</Text>
        </View>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="e.g. professional@needconnect.in"
            placeholderTextColor="#94A3B8"
            keyboardType="email-address"
            autoCapitalize="none"
            value={data.email}
            editable={editable}
            onChangeText={(email) => onChange({ ...data, email })}
            style={[styles.input, emailFocused && styles.inputFocused]}
            onFocus={() => setEmailFocused(true)}
            onBlur={() => setEmailFocused(false)}
          />
          <Feather
            name="mail"
            size={18}
            color={emailFocused ? "#4A6CF7" : "#94A3B8"}
            style={styles.inputIcon}
          />
        </View>

        {/* Bio Input */}
        <View style={styles.fieldLabelContainer}>
          <Text style={styles.fieldLabel}>
            Professional Bio <Text style={{ color: "#EF4444" }}>*</Text>
          </Text>
        </View>
        <View style={[styles.inputContainer, styles.bioContainer]}>
          <TextInput
            placeholder="Tell clients about your background, services, and why they should work with you..."
            placeholderTextColor="#94A3B8"
            value={data.bio}
            editable={editable}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            onChangeText={(bio) => onChange({ ...data, bio })}
            style={[
              styles.input,
              styles.bio,
              bioFocused && styles.inputFocused,
            ]}
            onFocus={() => setBioFocused(true)}
            onBlur={() => setBioFocused(false)}
          />
          <Feather
            name="align-left"
            size={18}
            color={bioFocused ? "#4A6CF7" : "#94A3B8"}
            style={[styles.inputIcon, styles.bioIcon]}
          />
        </View>

        {/* Character count for bio */}
        {editable && (
          <Text style={styles.charCount}>
            {data.bio?.length || 0}/500 characters
          </Text>
        )}

        <CountryCodePicker
          visible={pickerVisible}
          onClose={() => setPickerVisible(false)}
          onSelect={(country) => {
            setSelectedCountry(country);
            onChange({
              ...data,
              contact: { ...data.contact, countryCode: country.code },
            });
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  // --- View Mode Styles ---
  viewCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
      },
      android: {
        elevation: 4,
      },
      default: {},
    }),
  },
  bannerGradient: {
    height: 120,
    width: "100%",
    position: "relative",
  },
  bannerOverlay: {
    padding: 14,
    alignItems: "flex-end",
  },
  availPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  availDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  availText: {
    color: "#FFFFFF",
    fontSize: 11.5,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  viewContent: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 24,
    marginTop: -50,
  },
  avatarBorder: {
    padding: 4,
    backgroundColor: "#FFFFFF",
    borderRadius: 56,
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
  },
  viewAvatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  viewName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 12,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  viewBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    marginTop: 8,
    gap: 6,
  },
  viewProfession: {
    fontSize: 13.5,
    fontWeight: "700",
    color: "#4A6CF7",
  },
  viewLocationBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 5,
  },
  viewLocationText: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  statsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#F8FAFC",
    width: "100%",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  statLabel: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: "#E2E8F0",
  },
  bioBox: {
    width: "100%",
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  bioHeading: {
    fontSize: 13,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  viewBio: {
    fontSize: 14,
    lineHeight: 22,
    color: "#334155",
  },
  viewContactGrid: {
    width: "100%",
    gap: 10,
    marginTop: 16,
  },
  viewContactItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  contactIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  contactTypeLabel: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
  },
  viewContactText: {
    fontSize: 14,
    color: "#0F172A",
    fontWeight: "600",
  },

  // --- Edit Mode Styles ---
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 22,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
      default: {},
    }),
  },
  editHeader: {
    marginBottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  closeButton: {
    padding: 6,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
  },
  editTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  editSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 3,
  },
  photoContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  photoWrapper: {
    position: "relative",
    width: 104,
    height: 104,
    borderRadius: 52,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#EEF2FF",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  uploadOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  photoHint: {
    fontSize: 13,
    color: "#4A6CF7",
    fontWeight: "700",
    marginTop: 8,
  },
  availToggleCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 20,
  },
  availToggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  availToggleDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  availToggleTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    color: "#0F172A",
  },
  availToggleSubtitle: {
    fontSize: 11.5,
    color: "#64748B",
    marginTop: 1,
  },
  fieldLabelContainer: {
    marginBottom: 6,
    marginLeft: 2,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: "700",
    color: "#475569",
    letterSpacing: 0.2,
  },
  inputContainer: {
    position: "relative",
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: 14,
    zIndex: 10,
  },
  bioIcon: {
    top: 14,
  },
  input: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 42,
    paddingVertical: 13,
    fontSize: 14.5,
    color: "#0F172A",
    backgroundColor: "#F8FAFC",
  },
  inputFocused: {
    borderColor: "#4A6CF7",
    backgroundColor: "#FFFFFF",
    shadowColor: "#4A6CF7",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  locationButton: {
    position: "absolute",
    right: 12,
    padding: 8,
  },
  bio: {
    minHeight: 110,
    textAlignVertical: "top",
    paddingTop: 14,
  },
  bioContainer: {
    alignItems: "flex-start",
  },
  phoneInput: {
    paddingLeft: 42,
  },
  charCount: {
    fontSize: 11,
    color: "#94A3B8",
    textAlign: "right",
    marginTop: -10,
    marginBottom: 12,
  },
  phoneInputRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
    alignItems: "center",
  },
  countryPickerButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 48,
    gap: 6,
  },
  countryFlag: {
    fontSize: 18,
  },
  countryCodeText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  errorHint: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: -12,
    marginBottom: 12,
    marginLeft: 2,
  },
});
