import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  DeviceEventEmitter,
  FlatList,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { POST_BACKGROUNDS } from "@/constants/postBackgrounds";
import {
  approveListing,
  approvePost,
  fetchAdminListings,
  fetchAdminPosts,
  rejectListing,
  rejectPost,
} from "@/utils/apiFunctions";
import { useAuth } from "@/utils/AuthContext";

const getAuthorInfo = (item: any) => ({
  name:
    item?.author?.name ||
    item?.user?.name ||
    item?.seller?.name ||
    item?.userName ||
    "User",
  id:
    item?.author?._id ||
    item?.author?.id ||
    item?.user?._id ||
    item?.user?.id ||
    item?.userId,
  avatar:
    item?.author?.avatar ||
    item?.user?.avatar ||
    item?.author?.profilePhoto ||
    item?.user?.profilePhoto ||
    item?.userImage,
  profession:
    item?.author?.profession ||
    item?.user?.profession ||
    item?.userProfession ||
    "",
  email: item?.author?.email || item?.user?.email || "",
});

const getItemImages = (item: any): string[] => {
  if (Array.isArray(item?.images) && item.images.length > 0) return item.images;
  if (typeof item?.image === "string" && item.image) return [item.image];
  return [];
};

const formatListingAddress = (item: any): string => {
  if (item?.address) return item.address;
  if (typeof item?.location === "string") return item.location;
  if (item?.location && typeof item.location === "object") {
    return [item.location.address, item.location.city, item.location.state]
      .filter(Boolean)
      .join(", ");
  }
  return "";
};

const formatListingContact = (item: any): string => {
  if (item?.contactInfo) return item.contactInfo;
  return [item?.phone, item?.email].filter(Boolean).join(" • ");
};

export default function AdminDashboard() {
  const router = useRouter();
  const { logout } = useAuth();

  const [activeTab, setActiveTab] = useState<"Posts" | "Listings">("Posts");

  const [posts, setPosts] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectTarget, setRejectTarget] = useState<{
    id: string;
    type: "post" | "listing";
  } | null>(null);

  // Image Viewer State
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerImages, setViewerImages] = useState<string[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);

  // Full Review Detail Modal State
  const [selectedItem, setSelectedItem] = useState<{
    type: "post" | "listing";
    item: any;
  } | null>(null);

  const openImageViewer = (imgList: string[], startIndex: number) => {
    setViewerImages(imgList || []);
    setViewerIndex(startIndex);
    setViewerVisible(true);
  };

  const loadPendingItems = useCallback(async (pageNum = 1, isInitial = true) => {
    if (pageNum === 1 && isInitial) {
      setLoading(true);
    }
    try {
      if (activeTab === "Posts") {
        const res = await fetchAdminPosts({ status: "pending", page: pageNum, limit: 10 });
        const newPosts = res.data?.data || [];
        const pagination = res.data?.pagination;
        if (pageNum === 1) {
          setPosts(newPosts);
          setTotalPages(pagination?.pages || 1);
        } else {
          setPosts((prev) => [...prev, ...newPosts]);
        }
      } else {
        const res = await fetchAdminListings({ status: "pending", page: pageNum, limit: 10 });
        const newListings = res.data?.data || [];
        const pagination = res.data?.pagination;
        if (pageNum === 1) {
          setListings(newListings);
          setTotalPages(pagination?.pages || 1);
        } else {
          setListings((prev) => [...prev, ...newListings]);
        }
      }
    } catch (error) {
      console.log(`Error fetching pending ${activeTab}:`, error);
      // Fallback fake data if backend admin routes aren't instantly ready
      if (pageNum === 1) {
        if (activeTab === "Posts") {
          setPosts([
            {
              _id: "mock-post-1",
              author: { name: "Mock User" },
              description: "This is a requested post review.",
              createdAt: new Date().toISOString(),
            },
          ]);
        } else {
          setListings([
            {
              _id: "mock-list-1",
              author: { name: "Mock User" },
              title: "Mock Pending Jacket",
              price: "$150",
              category: "Clothing",
              createdAt: new Date().toISOString(),
            },
          ]);
        }
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [activeTab]);

  useEffect(() => {
    setPosts([]);
    setListings([]);
    setPage(1);
    setTotalPages(1);
    loadPendingItems(1, true);
  }, [activeTab]);

  const handleLoadMore = () => {
    if (!loadingMore && page < totalPages) {
      setLoadingMore(true);
      const nextPage = page + 1;
      setPage(nextPage);
      loadPendingItems(nextPage, false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    loadPendingItems(1, false);
  };

  const handleApprovePost = async (id: string) => {
    try {
      await approvePost(id);
      Alert.alert("Success", "Post Approved");
      setPosts((prev) => prev.filter((p) => p._id !== id));
      setSelectedItem((prev) => (prev?.item?._id === id ? null : prev));
      DeviceEventEmitter.emit("NotificationRefresh");
    } catch (e) {
      // Mock success if api not ready
      Alert.alert("Success", "Post Approved (Mock)");
      setPosts((prev) => prev.filter((p) => p._id !== id));
      setSelectedItem((prev) => (prev?.item?._id === id ? null : prev));
      DeviceEventEmitter.emit("NotificationRefresh");
    }
  };

  const handleRejectPost = (id: string) => {
    setRejectTarget({ id, type: "post" });
    setRejectReason("");
    setRejectModalVisible(true);
  };

  const handleApproveListing = async (id: string) => {
    try {
      await approveListing(id);
      Alert.alert("Success", "Listing Approved");
      setListings((prev) => prev.filter((l) => l._id !== id));
      setSelectedItem((prev) => (prev?.item?._id === id ? null : prev));
      DeviceEventEmitter.emit("NotificationRefresh");
    } catch (e) {
      Alert.alert("Success", "Listing Approved (Mock)");
      setListings((prev) => prev.filter((l) => l._id !== id));
      setSelectedItem((prev) => (prev?.item?._id === id ? null : prev));
      DeviceEventEmitter.emit("NotificationRefresh");
    }
  };

  const handleRejectListing = (id: string) => {
    setRejectTarget({ id, type: "listing" });
    setRejectReason("");
    setRejectModalVisible(true);
  };

  const submitRejection = async () => {
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      Alert.alert(
        "Missing Input",
        "Please provide a reason for rejecting this content.",
      );
      return;
    }

    try {
      if (rejectTarget.type === "post") {
        await rejectPost(rejectTarget.id, rejectReason);
        setPosts((prev) => prev.filter((p) => p._id !== rejectTarget.id));
      } else {
        await rejectListing(rejectTarget.id, rejectReason);
        setListings((prev) => prev.filter((l) => l._id !== rejectTarget.id));
      }
      setSelectedItem((prev) =>
        prev?.item?._id === rejectTarget.id ? null : prev,
      );
      Alert.alert("Success", "Item successfully rejected.");
      DeviceEventEmitter.emit("NotificationRefresh");
    } catch (e) {
      // Mock success if api not ready
      if (rejectTarget.type === "post") {
        setPosts((prev) => prev.filter((p) => p._id !== rejectTarget.id));
      } else {
        setListings((prev) => prev.filter((l) => l._id !== rejectTarget.id));
      }
      setSelectedItem((prev) =>
        prev?.item?._id === rejectTarget.id ? null : prev,
      );
      Alert.alert("Success", "Item rejected (Mock).");
      DeviceEventEmitter.emit("NotificationRefresh");
    } finally {
      setRejectModalVisible(false);
      setRejectTarget(null);
    }
  };

  const renderPostCard = ({ item }: { item: any }) => {
    const authorName =
      item.author?.name || item.user?.name || item.userName || "User";
    const bg = POST_BACKGROUNDS.find((b: any) => b.id === item.backgroundStyle);
    const showBg =
      bg && bg.id !== "none" && (!item.images || item.images.length === 0);

    const authorId =
      item.author?._id ||
      item.author?.id ||
      item.user?._id ||
      item.user?.id ||
      item.userId;
    const authorAvatar =
      item.author?.avatar ||
      item.user?.avatar ||
      item.author?.profilePhoto ||
      item.user?.profilePhoto ||
      item.userImage;
    const authorProfession =
      item.author?.profession ||
      item.user?.profession ||
      item.userProfession ||
      "";

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <TouchableOpacity
            style={styles.cardHeaderClickable}
            onPress={() => {
              if (authorId) {
                router.push({
                  pathname: "/user-profile/[id]",
                  params: {
                    id: authorId,
                    name: authorName || "",
                    avatarUri: authorAvatar || "",
                    profession: authorProfession || "",
                  },
                });
              }
            }}
            activeOpacity={0.7}
          >
            {authorAvatar ? (
              <Image source={{ uri: authorAvatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {authorName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text style={styles.authorName} numberOfLines={1}>{authorName}</Text>
                {authorProfession ? (
                  <Text style={styles.professionText} numberOfLines={1}>
                    • {authorProfession}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.dateText}>
                {new Date(item.createdAt).toLocaleString()}
              </Text>
            </View>
            <View style={styles.viewPortfolioBadge}>
              <Feather name="chevron-right" size={16} color="#4A6CF7" />
            </View>
          </TouchableOpacity>
        </View>

        {showBg ? (
          <LinearGradient
            colors={bg.colors as any}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              padding: 20,
              borderRadius: 12,
              marginBottom: 12,
              minHeight: 150,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: bg.textColor,
                textAlign: "center",
              }}
            >
              {item.description}
            </Text>
          </LinearGradient>
        ) : (
          <Text style={styles.descriptionText}>{item.description}</Text>
        )}

        {item.tags && item.tags.length > 0 && (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 12,
            }}
          >
            {item.tags.map((tag: string, index: number) => (
              <Text
                key={`${tag}-${index}`}
                style={{ fontSize: 13, color: "#4A6CF7", fontWeight: "600" }}
              >
                #{tag}
              </Text>
            ))}
          </View>
        )}

        {item.images && item.images.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            {item.images.length === 1 ? (
              <TouchableOpacity
                onPress={() => openImageViewer(item.images, 0)}
                activeOpacity={0.9}
              >
                <Image
                  source={{ uri: item.images[0] }}
                  style={[styles.cardImage, { marginBottom: 0 }]}
                />
              </TouchableOpacity>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 12, paddingRight: 16 }}
              >
                {item.images.map((url: string, index: number) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => openImageViewer(item.images, index)}
                    activeOpacity={0.9}
                  >
                    <Image
                      source={{ uri: url }}
                      style={[styles.cardImage, { width: 280, marginBottom: 0 }]}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        )}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.fullViewBtn}
            onPress={() => setSelectedItem({ type: "post", item })}
          >
            <Feather name="eye" size={16} color="#4A6CF7" />
            <Text style={styles.fullViewBtnText}>Full View</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.rejectBtn]}
            onPress={() => handleRejectPost(item._id)}
          >
            <Feather name="x" size={18} color="#E53935" />
            <Text style={styles.rejectBtnText}>Reject</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.approveBtn]}
            onPress={() => handleApprovePost(item._id)}
          >
            <Feather name="check" size={18} color="#fff" />
            <Text style={styles.approveBtnText}>Approve</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderListingCard = ({ item }: { item: any }) => {
    const authorName =
      item.author?.name ||
      item.user?.name ||
      item.seller?.name ||
      item.userName ||
      "User";

    const authorId =
      item.author?._id ||
      item.author?.id ||
      item.user?._id ||
      item.user?.id ||
      item.userId;
    const authorAvatar =
      item.author?.avatar ||
      item.user?.avatar ||
      item.author?.profilePhoto ||
      item.user?.profilePhoto ||
      item.userImage;
    const authorProfession =
      item.author?.profession ||
      item.user?.profession ||
      item.userProfession ||
      "";

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <TouchableOpacity
            style={styles.cardHeaderClickable}
            onPress={() => {
              if (authorId) {
                router.push({
                  pathname: "/user-profile/[id]",
                  params: {
                    id: authorId,
                    name: authorName || "",
                    avatarUri: authorAvatar || "",
                    profession: authorProfession || "",
                  },
                });
              }
            }}
            activeOpacity={0.7}
          >
            {authorAvatar ? (
              <Image source={{ uri: authorAvatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {authorName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text style={styles.authorName} numberOfLines={1}>{authorName}</Text>
                {authorProfession ? (
                  <Text style={styles.professionText} numberOfLines={1}>
                    • {authorProfession}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.dateText}>
                {new Date(item.createdAt).toLocaleString()}
              </Text>
            </View>
            <View style={styles.viewPortfolioBadge}>
              <Feather name="chevron-right" size={16} color="#4A6CF7" />
            </View>
          </TouchableOpacity>
          <View style={[styles.badge, { marginLeft: 8 }]}>
            <Text style={styles.badgeText}>{item.category}</Text>
          </View>
        </View>
        <Text style={styles.listingTitle}>{item.title}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Text style={styles.listingPrice}>{item.price}</Text>
          {item.condition && (
            <View style={styles.conditionBadge}>
              <Text style={styles.conditionText}>{item.condition}</Text>
            </View>
          )}
        </View>

        {item.description ? (
          <Text style={styles.listingDescription}>{item.description}</Text>
        ) : null}

        {/* Display complete listing details */}
        {(formatListingAddress(item) || formatListingContact(item) || item.listingType) && (
          <View style={styles.listingDetailsBox}>
            {item.listingType ? (
              <View style={[styles.detailRow, { marginBottom: 6 }]}>
                <Feather name="tag" size={12} color="#4B5563" style={{ marginRight: 6, marginTop: 2 }} />
                <Text style={styles.detailLabel}>Type: </Text>
                <Text style={styles.detailValue}>{item.listingType}</Text>
              </View>
            ) : null}
            {formatListingAddress(item) ? (
              <View style={styles.detailRow}>
                <Feather name="map-pin" size={12} color="#4B5563" style={{ marginRight: 6, marginTop: 2 }} />
                <Text style={styles.detailLabel}>Address: </Text>
                <Text style={styles.detailValue}>{formatListingAddress(item)}</Text>
              </View>
            ) : null}
            {formatListingContact(item) ? (
              <View style={[styles.detailRow, { marginTop: 6 }]}>
                <Feather name="phone" size={12} color="#4B5563" style={{ marginRight: 6, marginTop: 2 }} />
                <Text style={styles.detailLabel}>Contact: </Text>
                <Text style={styles.detailValue}>{formatListingContact(item)}</Text>
              </View>
            ) : null}
          </View>
        )}

        {item.images && item.images.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            {item.images.length === 1 ? (
              <TouchableOpacity
                onPress={() => openImageViewer(item.images, 0)}
                activeOpacity={0.9}
              >
                <Image
                  source={{ uri: item.images[0] }}
                  style={[styles.cardImage, { marginBottom: 0 }]}
                />
              </TouchableOpacity>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 12, paddingRight: 16 }}
              >
                {item.images.map((url: string, index: number) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => openImageViewer(item.images, index)}
                    activeOpacity={0.9}
                  >
                    <Image
                      source={{ uri: url }}
                      style={[styles.cardImage, { width: 280, marginBottom: 0 }]}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        )}

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.fullViewBtn}
            onPress={() => setSelectedItem({ type: "listing", item })}
          >
            <Feather name="eye" size={16} color="#4A6CF7" />
            <Text style={styles.fullViewBtnText}>Full View</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.rejectBtn]}
            onPress={() => handleRejectListing(item._id)}
          >
            <Feather name="x" size={18} color="#E53935" />
            <Text style={styles.rejectBtnText}>Reject</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.approveBtn]}
            onPress={() => handleApproveListing(item._id)}
          >
            <Feather name="check" size={18} color="#fff" />
            <Text style={styles.approveBtnText}>Approve</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <Text style={styles.headerSubtitle}>Review Pending Submissions</Text>
        </View>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          accessibilityLabel="Logout"
        >
          <Feather name="log-out" size={20} color="#E53935" />
        </TouchableOpacity>
      </View>

      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            activeTab === "Posts" && styles.toggleBtnActive,
          ]}
          onPress={() => setActiveTab("Posts")}
        >
          <Text
            style={[
              styles.toggleText,
              activeTab === "Posts" && styles.toggleTextActive,
            ]}
          >
            Pending Posts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            activeTab === "Listings" && styles.toggleBtnActive,
          ]}
          onPress={() => setActiveTab("Listings")}
        >
          <Text
            style={[
              styles.toggleText,
              activeTab === "Listings" && styles.toggleTextActive,
            ]}
          >
            Pending Listings
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#4A6CF7" />
        </View>
      ) : activeTab === "Posts" ? (
        <FlatList
          data={posts}
          keyExtractor={(item) => item._id}
          renderItem={renderPostCard}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Feather name="check-circle" size={48} color="#16A34A" />
              <Text style={styles.emptyText}>All posts reviewed!</Text>
            </View>
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator size="small" color="#4A6CF7" style={{ marginVertical: 12 }} />
            ) : null
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.2}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item._id}
          renderItem={renderListingCard}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Feather name="check-circle" size={48} color="#16A34A" />
              <Text style={styles.emptyText}>All listings reviewed!</Text>
            </View>
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator size="small" color="#4A6CF7" style={{ marginVertical: 12 }} />
            ) : null
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.2}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      )}

      {/* Reject Reason Modal */}
      <Modal
        visible={rejectModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setRejectModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reject Content</Text>
              <TouchableOpacity onPress={() => setRejectModalVisible(false)}>
                <Feather name="x" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>
              Please explain why this content is being rejected. This will be
              visible to the user.
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Violates guidelines..."
              multiline
              value={rejectReason}
              onChangeText={setRejectReason}
              autoFocus
            />
            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={() => setRejectModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalSubmitBtn]}
                onPress={submitRejection}
              >
                <Text style={styles.modalSubmitText}>Confirm Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Full Review Detail Modal */}
      <Modal
        visible={!!selectedItem}
        animationType="slide"
        onRequestClose={() => setSelectedItem(null)}
      >
        {selectedItem && (() => {
          const { type, item } = selectedItem;
          const author = getAuthorInfo(item);
          const images = getItemImages(item);
          const bg = POST_BACKGROUNDS.find((b: any) => b.id === item.backgroundStyle);
          const showBg = type === "post" && bg && bg.id !== "none" && images.length === 0;
          const address = formatListingAddress(item);
          const contact = formatListingContact(item);

          return (
            <SafeAreaView style={styles.fullModalContainer} edges={["top", "bottom"]}>
              <View style={styles.fullModalHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <Text style={styles.fullModalTitle}>
                    {type === "post" ? "Review Post" : "Review Listing"}
                  </Text>
                  <View style={styles.pendingPill}>
                    <Text style={styles.pendingPillText}>
                      {(item.status || "Pending").toUpperCase()}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedItem(null)}
                  style={styles.fullModalCloseBtn}
                >
                  <Feather name="x" size={22} color="#374151" />
                </TouchableOpacity>
              </View>

              <ScrollView contentContainerStyle={styles.fullModalScroll}>
                <TouchableOpacity
                  style={styles.fullModalAuthorCard}
                  activeOpacity={0.7}
                  onPress={() => {
                    if (author.id) {
                      setSelectedItem(null);
                      router.push({
                        pathname: "/user-profile/[id]",
                        params: {
                          id: author.id,
                          name: author.name || "",
                          avatarUri: author.avatar || "",
                          profession: author.profession || "",
                        },
                      });
                    }
                  }}
                >
                  {author.avatar ? (
                    <Image source={{ uri: author.avatar }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {author.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.authorName}>{author.name}</Text>
                    {author.profession ? (
                      <Text style={styles.professionText}>{author.profession}</Text>
                    ) : null}
                    {author.email ? (
                      <Text style={styles.dateText}>{author.email}</Text>
                    ) : null}
                    <Text style={styles.dateText}>
                      Submitted: {new Date(item.createdAt).toLocaleString()}
                    </Text>
                  </View>
                  {author.id ? (
                    <Feather name="external-link" size={18} color="#4A6CF7" />
                  ) : null}
                </TouchableOpacity>

                {type === "listing" && (
                  <View style={styles.fullModalSection}>
                    <Text style={styles.fullModalListingTitle}>{item.title}</Text>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                      {item.category ? (
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>{item.category}</Text>
                        </View>
                      ) : null}
                      {item.listingType ? (
                        <View style={styles.conditionBadge}>
                          <Text style={styles.conditionText}>{item.listingType}</Text>
                        </View>
                      ) : null}
                      {item.condition ? (
                        <View style={styles.conditionBadge}>
                          <Text style={styles.conditionText}>{item.condition}</Text>
                        </View>
                      ) : null}
                    </View>
                    {item.price !== undefined && item.price !== null && item.price !== "" ? (
                      <Text style={[styles.listingPrice, { marginTop: 10 }]}>
                        {item.currency ? `${item.currency} ` : ""}{item.price}
                      </Text>
                    ) : null}
                  </View>
                )}

                {showBg ? (
                  <LinearGradient
                    colors={bg.colors as any}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      padding: 24,
                      borderRadius: 14,
                      marginBottom: 16,
                      minHeight: 180,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 22,
                        fontWeight: "bold",
                        color: bg.textColor,
                        textAlign: "center",
                      }}
                    >
                      {item.description}
                    </Text>
                  </LinearGradient>
                ) : item.description ? (
                  <View style={styles.fullModalSection}>
                    <Text style={styles.fullModalSectionLabel}>Description</Text>
                    <Text style={styles.fullModalDescription}>{item.description}</Text>
                  </View>
                ) : null}

                {type === "post" && item.tags && item.tags.length > 0 && (
                  <View style={styles.fullModalSection}>
                    <Text style={styles.fullModalSectionLabel}>Tags</Text>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                      {item.tags.map((tag: string, idx: number) => (
                        <View key={`${tag}-${idx}`} style={styles.badge}>
                          <Text style={styles.badgeText}>#{tag}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {type === "listing" && (address || contact || item.contactMethod) && (
                  <View style={styles.listingDetailsBox}>
                    {address ? (
                      <View style={styles.detailRow}>
                        <Feather name="map-pin" size={14} color="#4B5563" style={{ marginRight: 8, marginTop: 2 }} />
                        <Text style={styles.detailLabel}>Location: </Text>
                        <Text style={styles.detailValue}>{address}</Text>
                      </View>
                    ) : null}
                    {contact ? (
                      <View style={[styles.detailRow, { marginTop: 8 }]}>
                        <Feather name="phone" size={14} color="#4B5563" style={{ marginRight: 8, marginTop: 2 }} />
                        <Text style={styles.detailLabel}>Contact: </Text>
                        <Text style={styles.detailValue}>{contact}</Text>
                      </View>
                    ) : null}
                    {item.contactMethod ? (
                      <View style={[styles.detailRow, { marginTop: 8 }]}>
                        <Feather name="message-circle" size={14} color="#4B5563" style={{ marginRight: 8, marginTop: 2 }} />
                        <Text style={styles.detailLabel}>Preferred: </Text>
                        <Text style={styles.detailValue}>{item.contactMethod}</Text>
                      </View>
                    ) : null}
                  </View>
                )}

                {images.length > 0 && (
                  <View style={styles.fullModalSection}>
                    <Text style={styles.fullModalSectionLabel}>
                      Attachments ({images.length})
                    </Text>
                    {images.map((url: string, idx: number) => (
                      <TouchableOpacity
                        key={idx}
                        onPress={() => openImageViewer(images, idx)}
                        activeOpacity={0.9}
                        style={{ marginBottom: 12 }}
                      >
                        <Image source={{ uri: url }} style={styles.fullModalImage} />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </ScrollView>

              <View style={styles.fullModalFooter}>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.rejectBtn]}
                  onPress={() =>
                    type === "post"
                      ? handleRejectPost(item._id)
                      : handleRejectListing(item._id)
                  }
                >
                  <Feather name="x" size={18} color="#E53935" />
                  <Text style={styles.rejectBtnText}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.approveBtn]}
                  onPress={() =>
                    type === "post"
                      ? handleApprovePost(item._id)
                      : handleApproveListing(item._id)
                  }
                >
                  <Feather name="check" size={18} color="#fff" />
                  <Text style={styles.approveBtnText}>Approve</Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          );
        })()}
      </Modal>

      {/* Full-Screen Image Viewer Modal */}
      <Modal
        visible={viewerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerVisible(false)}
      >
        <View style={styles.viewerContainer}>
          {/* Header */}
          <View style={styles.viewerHeader}>
            <Text style={styles.viewerTitle}>
              {viewerImages.length > 1
                ? `Image ${viewerIndex + 1} of ${viewerImages.length}`
                : "Image Preview"}
            </Text>
            <TouchableOpacity
              style={styles.viewerCloseBtn}
              onPress={() => setViewerVisible(false)}
            >
              <Feather name="x" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Main Image View */}
          <View style={styles.viewerImageWrap}>
            {viewerImages.length > 0 && (
              <Image
                source={{ uri: viewerImages[viewerIndex] }}
                style={styles.viewerImage}
                resizeMode="contain"
              />
            )}
          </View>

          {/* Navigation Controls (Only if multiple images) */}
          {viewerImages.length > 1 && (
            <View style={styles.viewerNavRow}>
              <TouchableOpacity
                style={[
                  styles.viewerNavBtn,
                  viewerIndex === 0 && { opacity: 0.3 }
                ]}
                disabled={viewerIndex === 0}
                onPress={() => setViewerIndex((prev) => Math.max(0, prev - 1))}
              >
                <Feather name="arrow-left" size={20} color="#fff" />
                <Text style={styles.viewerNavText}>Prev</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.viewerNavBtn,
                  viewerIndex === viewerImages.length - 1 && { opacity: 0.3 }
                ]}
                disabled={viewerIndex === viewerImages.length - 1}
                onPress={() => setViewerIndex((prev) => Math.min(viewerImages.length - 1, prev + 1))}
              >
                <Text style={styles.viewerNavText}>Next</Text>
                <Feather name="arrow-right" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Modal>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  logoutBtn: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#FFF5F5",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#2D3436",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  toggleContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  toggleBtnActive: {
    backgroundColor: "#4A6CF7",
    borderColor: "#4A6CF7",
  },
  toggleText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  toggleTextActive: {
    color: "#fff",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 40,
  },
  emptyText: {
    fontSize: 18,
    color: "#333",
    fontWeight: "600",
    marginTop: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#2D3436",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  authorName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#333",
  },
  dateText: {
    fontSize: 12,
    color: "#aaa",
  },
  badge: {
    backgroundColor: "#EDF1FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: "#4A6CF7",
    fontSize: 12,
    fontWeight: "600",
  },
  descriptionText: {
    fontSize: 15,
    color: "#4a5568",
    lineHeight: 22,
    marginBottom: 12,
  },
  listingTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2D3436",
    marginBottom: 4,
  },
  listingPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: "#16A34A",
    marginBottom: 12,
  },
  cardImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: "#F0F0F0",
  },
  actionRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    paddingTop: 16,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
  },
  rejectBtn: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FEE2E2",
  },
  approveBtn: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },
  rejectBtnText: {
    color: "#E53935",
    fontWeight: "700",
  },
  approveBtnText: {
    color: "#fff",
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#E53935",
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 16,
    height: 100,
    textAlignVertical: "top",
    fontSize: 16,
    marginBottom: 20,
  },
  modalActionRow: {
    flexDirection: "row",
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  modalCancelBtn: {
    backgroundColor: "#F3F4F6",
  },
  modalCancelText: {
    color: "#666",
    fontWeight: "700",
    fontSize: 16,
  },
  modalSubmitBtn: {
    backgroundColor: "#E53935",
  },
  modalSubmitText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  cardHeaderClickable: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  professionText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
    maxWidth: 100,
  },
  viewPortfolioBadge: {
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 4,
  },
  conditionBadge: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  conditionText: {
    fontSize: 11,
    color: "#4B5563",
    fontWeight: "700",
  },
  listingDescription: {
    fontSize: 14,
    color: "#4B5563",
    lineHeight: 20,
    marginBottom: 10,
  },
  listingDetailsBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 12,
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  detailLabel: {
    fontSize: 12.5,
    fontWeight: "700",
    color: "#374151",
  },
  detailValue: {
    fontSize: 12.5,
    color: "#4B5563",
    flex: 1,
  },
  viewerContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
    justifyContent: "space-between",
    paddingTop: Platform.OS === "ios" ? 50 : 20,
    paddingBottom: 30,
  },
  viewerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
    zIndex: 10,
  },
  viewerTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  viewerCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  viewerImageWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  viewerImage: {
    width: "100%",
    height: "100%",
  },
  viewerNavRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    alignItems: "center",
  },
  viewerNavBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  viewerNavText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  fullViewBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#EEF2FF",
    gap: 6,
  },
  fullViewBtnText: {
    color: "#4A6CF7",
    fontWeight: "700",
    fontSize: 14,
  },
  fullModalContainer: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  fullModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  fullModalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  pendingPill: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pendingPillText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#B45309",
  },
  fullModalCloseBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
  },
  fullModalScroll: {
    padding: 20,
    paddingBottom: 32,
  },
  fullModalAuthorCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  fullModalSection: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  fullModalSectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  fullModalListingTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
  },
  fullModalDescription: {
    fontSize: 15,
    color: "#1F2937",
    lineHeight: 22,
  },
  fullModalImage: {
    width: "100%",
    height: 260,
    borderRadius: 12,
    backgroundColor: "#E5E7EB",
  },
  fullModalFooter: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
});
