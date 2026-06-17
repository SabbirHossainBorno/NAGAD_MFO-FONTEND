// app/Notifications.js - FIXED FILTERING LOGIC
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Animated,
  Easing,
  StatusBar,
  Dimensions,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Navbar from "../components/Navbar";
import { useTheme } from "../constants/ThemeContext";
import ConnectionApi from '../services/ConnectionApi';

const { width } = Dimensions.get("window");

const TYPE_CONFIG = {
  success: { icon: "checkmark-circle", color: "#00b894", label: "Success" },
  warning: { icon: "alert-circle", color: "#f39c12", label: "Warning" },
  error:   { icon: "close-circle", color: "#e74c3c", label: "Error" },
  info:    { icon: "information-circle", color: "#2980b9", label: "Info" },
};

// Format time difference
const formatTimeAgo = (date) => {
  if (!date) return 'Just now';
  const now = new Date();
  const diffMs = now - new Date(date);
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return new Date(date).toLocaleDateString();
};

// ─── Inline Loading Spinner for Notifications List ───────────────────────────
function NotificationsLoadingSpinner({ isDarkMode }) {
  return (
    <View style={styles.listLoadingContainer}>
      <Image
        source={require('../assets/logo/LoadingSpinner.gif')}
        style={styles.listLoadingSpinner}
        resizeMode="contain"
      />
      <Text style={[styles.listLoadingText, { color: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)' }]}>
        Loading notifications...
      </Text>
    </View>
  );
}

// Stat Chip Component
function StatChip({ value, label, color, isDarkMode, delay }) {
  const anim = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(anim, { toValue: 1, duration: 350, easing: Easing.out(Easing.exp), useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, damping: 11, stiffness: 140, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.statChip,
        {
          opacity: anim,
          transform: [{ scale }],
          backgroundColor: isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.22)",
          borderColor: isDarkMode ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.35)",
        },
      ]}
    >
      <Text style={[styles.statValue, { color: color ?? "#fff" }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );
}

// Filter Tab Component
function FilterTab({ label, active, onPress, isDarkMode }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.92, duration: 70, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, damping: 8, stiffness: 200, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  return (
    <Pressable onPress={handlePress}>
      <Animated.View
        style={[
          styles.filterTab,
          { transform: [{ scale }] },
          active
            ? {
                backgroundColor: isDarkMode ? "#c0001a" : "#c0001a",
                borderColor: isDarkMode ? "#c0001a" : "#c0001a",
              }
            : {
                backgroundColor: isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                borderColor: isDarkMode ? "rgba(255,100,100,0.14)" : "rgba(0,0,0,0.10)",
              },
        ]}
      >
        <Text
          style={[
            styles.filterTabText,
            { color: active ? "#fff" : isDarkMode ? "rgba(255,255,255,0.50)" : "rgba(0,0,0,0.45)" },
          ]}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

// Notification Card Component
function NotifCard({ notif, isDarkMode, onPress, onDelete, index }) {
  const anim = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(18)).current;
  const pScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(index * 60),
      Animated.parallel([
        Animated.timing(anim, { toValue: 1, duration: 360, easing: Easing.out(Easing.exp), useNativeDriver: true }),
        Animated.timing(slideY, { toValue: 0, duration: 360, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const onIn = () => Animated.spring(pScale, { toValue: 0.975, stiffness: 300, damping: 15, useNativeDriver: true }).start();
  const onOut = () => Animated.spring(pScale, { toValue: 1, stiffness: 300, damping: 15, useNativeDriver: true }).start();

  const cfg = TYPE_CONFIG[notif.type] ?? TYPE_CONFIG.info;
  const timeAgo = formatTimeAgo(notif.created_at);
  const isUnread = !notif.is_read;

  const handleLongPress = () => {
    Alert.alert(
      'Delete Notification',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(notif._id) }
      ]
    );
  };

  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ translateY: slideY }, { scale: pScale }],
        marginBottom: 12,
      }}
    >
      <Pressable
        onPress={onPress}
        onLongPress={handleLongPress}
        onPressIn={onIn}
        onPressOut={onOut}
        android_ripple={{ color: "rgba(192,0,26,0.06)" }}
      >
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDarkMode
                ? isUnread ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)"
                : isUnread ? "#fff" : "#fafafa",
              borderLeftWidth: 4,
              borderLeftColor: isUnread ? cfg.color : "transparent",
              borderTopWidth: 1,
              borderRightWidth: 1,
              borderBottomWidth: 1,
              borderColor: isDarkMode 
                ? isUnread ? "rgba(255,100,100,0.2)" : "rgba(255,255,255,0.06)"
                : isUnread ? "rgba(192,0,26,0.15)" : "rgba(0,0,0,0.06)",
            },
          ]}
        >
          <View style={styles.cardContent}>
            <View style={styles.cardTitleRow}>
              <Text
                style={[
                  styles.cardTitle,
                  {
                    color: isDarkMode ? "#fff" : "#1a1a1a",
                    fontWeight: isUnread ? "700" : "500",
                  },
                ]}
                numberOfLines={1}
              >
                {notif.title}
              </Text>
              
              {isUnread && (
                <View style={[styles.unreadBadge, { backgroundColor: cfg.color }]}>
                  <Text style={styles.unreadBadgeText}>NEW</Text>
                </View>
              )}
              
              <Pressable 
                onPress={handleLongPress}
                style={styles.deleteIcon}
                hitSlop={10}
              >
                <Ionicons 
                  name="close-circle-outline" 
                  size={18} 
                  color={isDarkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.3)"} 
                />
              </Pressable>
            </View>

            <Text
              style={[
                styles.cardMsg,
                { 
                  color: isDarkMode 
                    ? isUnread ? "rgba(255,255,255,0.70)" : "rgba(255,255,255,0.50)"
                    : isUnread ? "rgba(0,0,0,0.65)" : "rgba(0,0,0,0.45)",
                },
              ]}
              numberOfLines={2}
            >
              {notif.message}
            </Text>

            <View style={styles.cardMeta}>
              <View style={styles.metaLeft}>
                {notif.merchant_name && (
                  <View style={[styles.merchantPill, { backgroundColor: cfg.color + "15", borderColor: cfg.color + "30" }]}>
                    <Ionicons name="business-outline" size={10} color={cfg.color} />
                    <Text style={[styles.merchantPillText, { color: cfg.color }]} numberOfLines={1}>
                      {notif.merchant_name}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.timeRow}>
                <Ionicons
                  name="time-outline"
                  size={11}
                  color={isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)"}
                />
                <Text style={[styles.timeText, { color: isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)" }]}>
                  {timeAgo}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// Main Component
export default function Notifications() {
  const router = useRouter();
  const { isDarkMode } = useTheme();
  
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [stats, setStats] = useState({ total: 0, unread: 0, read: 0 });
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Header animation
  const headerAnim = useRef(new Animated.Value(0)).current;
  const headerScale = useRef(new Animated.Value(0.97)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, { toValue: 1, duration: 480, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      Animated.spring(headerScale, { toValue: 1, damping: 14, stiffness: 100, useNativeDriver: true }),
    ]).start();
  }, []);

  const loadUnreadCount = async () => {
    try {
      const result = await ConnectionApi.getUnreadCount();
      if (result.success) {
        setUnreadCount(result.unreadCount);
      }
    } catch (error) {
      console.error('❌ Error loading unread count:', error);
    }
  };

  const loadNotifications = async (reset = false) => {
    try {
      const currentOffset = reset ? 0 : offset;
      const result = await ConnectionApi.getNotifications(filter, 20, currentOffset);
      
      if (result.success && result.data) {
        const newNotifications = result.data.notifications || [];
        const total = result.data.pagination?.total || 0;
        const limit = result.data.pagination?.limit || 20;
        
        if (reset) {
          setNotifications(newNotifications);
          setOffset(newNotifications.length);
        } else {
          setNotifications(prev => [...prev, ...newNotifications]);
          setOffset(prev => prev + newNotifications.length);
        }
        
        // ✅ Calculate stats from actual notifications
        const unreadCountInList = (reset ? newNotifications : notifications).filter(n => !n.is_read).length;
        setStats({
          total: total,
          unread: unreadCountInList,
          read: total - unreadCountInList,
        });
        
        setHasMore((currentOffset + limit) < total);
      } else {
        if (reset) {
          setNotifications([]);
          setStats({ total: 0, unread: 0, read: 0 });
        }
      }
    } catch (error) {
      console.error('❌ Error loading notifications:', error);
      if (reset) {
        setNotifications([]);
        setStats({ total: 0, unread: 0, read: 0 });
      }
    }
  };

  const loadData = async () => {
    try {
      await Promise.all([
        loadNotifications(true),
        loadUnreadCount()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filter]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      loadNotifications(true),
      loadUnreadCount()
    ]);
    setRefreshing(false);
  };

  const loadMore = () => {
    if (hasMore && !refreshing) {
      loadNotifications(false);
    }
  };

  const markAsRead = async (notificationId) => {
    const result = await ConnectionApi.markNotificationAsRead(notificationId);
    if (result.success) {
      setNotifications(prev =>
        prev.map(n => n._id === notificationId ? { ...n, is_read: true } : n)
      );
      setStats(prev => ({ 
        ...prev, 
        unread: Math.max(0, prev.unread - 1), 
        read: prev.read + 1 
      }));
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const markAllAsRead = async () => {
    const result = await ConnectionApi.markAllNotificationsAsRead();
    if (result.success) {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setStats(prev => ({ ...prev, unread: 0, read: prev.total }));
      setUnreadCount(0);
    } else {
      Alert.alert('Error', 'Failed to mark all as read. Please try again.');
    }
  };

  const deleteNotification = async (notificationId) => {
    const result = await ConnectionApi.deleteNotification(notificationId);
    if (result.success) {
      const deletedNotif = notifications.find(n => n._id === notificationId);
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      setStats(prev => ({ 
        ...prev, 
        total: prev.total - 1,
        unread: deletedNotif && !deletedNotif.is_read ? prev.unread - 1 : prev.unread,
        read: deletedNotif && deletedNotif.is_read ? prev.read - 1 : prev.read,
      }));
      if (deletedNotif && !deletedNotif.is_read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    }
  };

  // ✅ FIXED: Simple filtering - just show ALL notifications when filter is 'all'
  const getFilteredNotifications = () => {
    if (filter === 'all') {
      return notifications; // Show ALL notifications (both read and unread)
    }
    if (filter === 'unread') {
      return notifications.filter(n => !n.is_read);
    }
    if (filter === 'read') {
      return notifications.filter(n => n.is_read);
    }
    return notifications;
  };

  const filteredNotifications = getFilteredNotifications();
  
  // ✅ Separate unread and read for display in 'all' tab
  const unreadNotifications = filteredNotifications.filter(n => !n.is_read);
  const readNotifications = filteredNotifications.filter(n => n.is_read);

  const C = isDarkMode
    ? {
        bg: "#0a0000",
        heroGrad: ["#1a0000", "#3d0000", "#600000"],
        arcBorder: "rgba(255,255,255,0.07)",
        markAll: "#ff6b6b",
        filterRow: "#0a0000",
        statusBar: "light-content",
        statusBg: "#0a0000",
      }
    : {
        bg: "#f5f0f0",
        heroGrad: ["#c0001a", "#8b0000", "#5a0000"],
        arcBorder: "rgba(255,255,255,0.10)",
        markAll: "#c0001a",
        filterRow: "#f5f0f0",
        statusBar: "light-content",
        statusBg: "#c0001a",
      };

  return (
    <View style={[styles.root, { backgroundColor: C.bg }]}>
      <StatusBar barStyle={C.statusBar} backgroundColor={C.statusBg} translucent={false} />
      <Navbar title="Notifications" showBack={true} unreadCount={unreadCount} />

      {/* Header Section - Always visible instantly */}
      <Animated.View style={{ opacity: headerAnim, transform: [{ scale: headerScale }] }}>
        <LinearGradient
          colors={C.heroGrad}
          style={styles.statsBanner}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View pointerEvents="none" style={styles.arcTR}>
            <View style={[styles.arcCircle, { borderColor: C.arcBorder }]} />
          </View>

          <View style={styles.bannerTitleRow}>
            <View>
              <Text style={styles.bannerTitle}>Notifications</Text>
              <Text style={styles.bannerSub}>Stay updated on all activities</Text>
            </View>
            {unreadCount > 0 && (
              <Pressable onPress={markAllAsRead} style={({ pressed }) => [styles.markAllBtn, pressed && { opacity: 0.7 }]}>
                <Ionicons name="checkmark-done-outline" size={14} color="#fff" />
                <Text style={styles.markAllText}>Mark all read</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.statRow}>
            <StatChip value={stats.total} label="Total" isDarkMode={isDarkMode} delay={0} />
            <StatChip value={stats.unread} label="Unread" color={stats.unread > 0 ? "#FFD600" : "#fff"} isDarkMode={isDarkMode} delay={80} />
            <StatChip value={stats.read} label="Read" color="#00b894" isDarkMode={isDarkMode} delay={160} />
          </View>
        </LinearGradient>
      </Animated.View>

      <View style={[styles.filterRow, { backgroundColor: C.filterRow }]}>
        <FilterTab
          label={`All (${stats.total})`}
          active={filter === "all"}
          onPress={() => setFilter("all")}
          isDarkMode={isDarkMode}
        />
        <FilterTab
          label={`Unread (${stats.unread})`}
          active={filter === "unread"}
          onPress={() => setFilter("unread")}
          isDarkMode={isDarkMode}
        />
        <FilterTab
          label={`Read (${stats.read})`}
          active={filter === "read"}
          onPress={() => setFilter("read")}
          isDarkMode={isDarkMode}
        />
      </View>

      {/* Notifications List Area - Shows loader while loading */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#c0001a" colors={["#c0001a"]} />}
        onScroll={({ nativeEvent }) => {
          const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
          if (layoutMeasurement + contentOffset.y >= contentSize.height - 200) {
            loadMore();
          }
        }}
        scrollEventThrottle={400}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <NotificationsLoadingSpinner isDarkMode={isDarkMode} />
        ) : filteredNotifications.length === 0 ? (
          <View style={styles.empty}>
            <View style={[styles.emptyIconWrap, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)" }]}>
              <Ionicons name="notifications-off-outline" size={38} color={isDarkMode ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.22)"} />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? "#fff" : "#1a0000" }]}>
              No {filter !== "all" ? filter : ""} notifications
            </Text>
            <Text style={[styles.emptySub, { color: isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)" }]}>
              {filter === "unread" ? "You're all caught up!" : "Pull down to refresh"}
            </Text>
          </View>
        ) : (
          <>
            {filter === "all" ? (
              // ✅ Show ALL notifications (both read and unread) in one list
              <>
                {unreadNotifications.length > 0 && (
                  <>
                    <Text style={[styles.sectionLabel, { color: isDarkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)" }]}>
                      NEW ({unreadNotifications.length})
                    </Text>
                    {unreadNotifications.map((n, i) => (
                      <NotifCard 
                        key={n._id} 
                        notif={n} 
                        index={i} 
                        isDarkMode={isDarkMode} 
                        onPress={() => markAsRead(n._id)} 
                        onDelete={deleteNotification} 
                      />
                    ))}
                  </>
                )}
                
                {readNotifications.length > 0 && (
                  <>
                    <Text style={[styles.sectionLabel, { color: isDarkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)", marginTop: unreadNotifications.length > 0 ? 16 : 0 }]}>
                      READ ({readNotifications.length})
                    </Text>
                    {readNotifications.map((n, i) => (
                      <NotifCard 
                        key={n._id} 
                        notif={n} 
                        index={i + unreadNotifications.length} 
                        isDarkMode={isDarkMode} 
                        onPress={() => markAsRead(n._id)} 
                        onDelete={deleteNotification} 
                      />
                    ))}
                  </>
                )}
              </>
            ) : (
              // ✅ For 'unread' or 'read' filters, show flat list
              filteredNotifications.map((n, i) => (
                <NotifCard 
                  key={n._id} 
                  notif={n} 
                  index={i} 
                  isDarkMode={isDarkMode} 
                  onPress={() => markAsRead(n._id)} 
                  onDelete={deleteNotification} 
                />
              ))
            )}

            {hasMore && (
              <View style={styles.loadingMore}>
                <ActivityIndicator size="small" color="#c0001a" />
                <Text style={[styles.loadingMoreText, { color: isDarkMode ? "rgba(255,255,255,0.60)" : "rgba(0,0,0,0.60)" }]}>
                  Loading more...
                </Text>
              </View>
            )}

            <Text style={[styles.hint, { color: isDarkMode ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.20)" }]}>
              Long press a card to delete
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  
  // List Loading Spinner Styles
  listLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
    paddingVertical: 60,
  },
  listLoadingSpinner: {
    width: 60,
    height: 60,
  },
  listLoadingText: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
  },

  statsBanner: {
    marginHorizontal: 14,
    marginTop: 14,
    marginBottom: 0,
    borderRadius: 22,
    overflow: "hidden",
    padding: 18,
    shadowColor: "#7a0000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 10,
  },
  arcTR: { position: "absolute", top: -44, right: -44 },
  arcCircle: {
    width: 130, height: 130, borderRadius: 65,
    borderWidth: 22, borderStyle: "solid",
    position: "absolute", top: 0, left: 0,
  },
  bannerTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  bannerTitle: { fontSize: 18, fontWeight: "800", color: "#fff", letterSpacing: 0.2 },
  bannerSub: { fontSize: 11, color: "rgba(255,255,255,0.55)", marginTop: 3, fontWeight: "500" },
  markAllBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.22)",
  },
  markAllText: { fontSize: 11, color: "#fff", fontWeight: "600" },
  statRow: { flexDirection: "row", gap: 10 },
  statChip: {
    flex: 1, borderRadius: 14, borderWidth: 1,
    paddingVertical: 10, alignItems: "center", gap: 2,
  },
  statValue: { fontSize: 20, fontWeight: "800", lineHeight: 24 },
  statLabel: { fontSize: 9, color: "rgba(255,255,255,0.60)", fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.4 },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterTabText: { fontSize: 12, fontWeight: "600", letterSpacing: 0.2 },
  scrollContent: { paddingHorizontal: 14, paddingBottom: 36, minHeight: 300 },
  sectionLabel: {
    fontSize: 11, fontWeight: "700", letterSpacing: 1,
    textTransform: "uppercase", marginBottom: 10, paddingLeft: 4,
  },
  
  // Card Styles
  card: {
    flexDirection: "row",
    borderRadius: 14,
    paddingVertical: 14,
    paddingLeft: 0,
    paddingRight: 6,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardContent: {
    flex: 1,
    paddingLeft: 12,
    paddingRight: 8,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    flexWrap: "nowrap",
  },
  cardTitle: {
    fontSize: 13,
    letterSpacing: -0.2,
    flexShrink: 1,
    marginRight: 8,
  },
  unreadBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    alignItems: "center",
    marginRight: 4,
  },
  unreadBadgeText: {
    fontSize: 8,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.5,
  },
  deleteIcon: {
    padding: 2,
    marginLeft: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  cardMsg: {
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 8,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  metaLeft: {
    flex: 1,
  },
  merchantPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: "flex-start",
    borderWidth: 0.5,
  },
  merchantPillText: {
    fontSize: 10,
    fontWeight: "600",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  timeText: {
    fontSize: 10,
    fontWeight: "500",
  },
  
  empty: { flex: 1, justifyContent: "center", alignItems: "center", gap: 10, paddingTop: 50, minHeight: 300 },
  emptyIconWrap: { width: 80, height: 80, borderRadius: 24, justifyContent: "center", alignItems: "center", marginBottom: 4 },
  emptyTitle: { fontSize: 17, fontWeight: "800" },
  emptySub: { fontSize: 13, fontWeight: "500" },
  loadingMore: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10,
    paddingVertical: 16 
  },
  loadingMoreText: { fontSize: 12 },
  hint: { textAlign: "center", fontSize: 11, marginTop: 12, fontWeight: "500", letterSpacing: 0.2 },
});