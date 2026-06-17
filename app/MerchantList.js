// app/MerchantList.js - WITH TABLE VIEW TOGGLE (Keeping all existing design)
import {
  View, Text, StyleSheet, ScrollView, Pressable, TextInput,
  RefreshControl, Modal, Animated, Dimensions, Image,
  PanResponder, Alert, Linking, ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import Navbar from "../components/Navbar";
import BottomNavbar from "../components/BottomNavbar";
import { useTheme } from "../constants/ThemeContext";
import ConnectionApi from "../services/ConnectionApi";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApplicationDetailsModal } from "../components/AddMerchant/ApplicationDetailsModal";

const { width, height } = Dimensions.get("window");
const SHEET_HEIGHT    = height * 0.90;
const CLOSE_THRESHOLD = 80;
const IMAGE_BASE_URL  = "http://167.88.38.114:5002";

// ─── Status map ──────────────────────────────────────────────────────────────
const STATUS_MAP = {
  approved: { color: "#00b894", bg: "rgba(0,184,148,0.13)", darkBg: "rgba(0,184,148,0.20)", label: "Approved", icon: "checkmark-circle",   gradient: ["#00b894","#009e82"] },
  pending:  { color: "#f59e0b", bg: "rgba(245,158,11,0.13)", darkBg: "rgba(245,158,11,0.20)", label: "Pending",  icon: "time",               gradient: ["#f59e0b","#d97706"] },
  rejected: { color: "#ef4444", bg: "rgba(239,68,68,0.13)",  darkBg: "rgba(239,68,68,0.20)",  label: "Rejected", icon: "close-circle",       gradient: ["#ef4444","#dc2626"] },
  returned: { color: "#8B5CF6", bg: "rgba(139,92,246,0.13)", darkBg: "rgba(139,92,246,0.20)", label: "Returned", icon: "return-down-back",   gradient: ["#8B5CF6","#7C3AED"] },
};

// Format date
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// ─── Inline Loading Spinner for Merchants List ───────────────────────────────
function MerchantsLoadingSpinner({ isDarkMode }) {
  return (
    <View style={root.loadingContainer}>
      <Image
        source={require('../assets/logo/LoadingSpinner.gif')}
        style={root.loadingSpinner}
        resizeMode="contain"
      />
      <Text style={[root.loadingText, { color: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)' }]}>
        Loading merchants...
      </Text>
    </View>
  );
}

// ─── Table View Row Component ────────────────────────────────────────────────
function TableRow({ merchant, index, isDarkMode, onPress }) {
  const s = STATUS_MAP[merchant.status] || STATUS_MAP.pending;
  const bizName = merchant.merchant_display_name_en || "Unnamed";
  const location = merchant.business_address?.district || merchant.registered_address?.district || "N/A";
  const submittedDate = merchant.submitted_date ? new Date(merchant.submitted_date).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  }) : (merchant.created_at ? new Date(merchant.created_at).toLocaleDateString() : "N/A");
  
  return (
    <Pressable 
      onPress={onPress}
      style={({ pressed }) => [
        styles.tableRow,
        { 
          backgroundColor: isDarkMode ? "rgba(255,255,255,0.04)" : "#fff",
          borderBottomColor: isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"
        },
        pressed && styles.tableRowPressed
      ]}
    >
      <Text style={[styles.tableCell, styles.tableCellSl, { color: isDarkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)" }]}>
        {index + 1}
      </Text>
      <Text style={[styles.tableCell, styles.tableCellName, { color: isDarkMode ? "#fff" : "#1a1a1a" }]} numberOfLines={1}>
        {bizName}
      </Text>
      <Text style={[styles.tableCell, styles.tableCellLocation, { color: isDarkMode ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.6)" }]} numberOfLines={1}>
        {location}
      </Text>
      <Text style={[styles.tableCell, styles.tableCellDate, { color: isDarkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)" }]} numberOfLines={1}>
        {submittedDate}
      </Text>
      <View style={[styles.tableStatusChip, { backgroundColor: isDarkMode ? s.darkBg : s.bg }]}>
        <Text style={[styles.tableStatusText, { color: s.color }]}>{s.label}</Text>
      </View>
    </Pressable>
  );
}

// ─── Table Header Component ──────────────────────────────────────────────────
function TableHeader({ isDarkMode }) {
  return (
    <View style={[styles.tableHeader, { backgroundColor: isDarkMode ? "#1a0a0a" : "#c0001a" }]}>
      <Text style={[styles.tableHeaderCell, styles.tableHeaderSl]}>SL</Text>
      <Text style={[styles.tableHeaderCell, styles.tableHeaderName]}>Merchant</Text>
      <Text style={[styles.tableHeaderCell, styles.tableHeaderLocation]}>Location</Text>
      <Text style={[styles.tableHeaderCell, styles.tableHeaderDate]}>Submitted</Text>
      <Text style={[styles.tableHeaderCell, styles.tableHeaderStatus]}>Status</Text>
    </View>
  );
}

// ─── Table View Styles ───────────────────────────────────────────────────────
const styles = StyleSheet.create({
  tableWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
  },
  tableRowPressed: {
    opacity: 0.7,
  },
  tableCell: {
    fontSize: 11,
    fontWeight: "500",
  },
  tableCellSl: {
    width: 28,
  },
  tableCellName: {
    flex: 2.5,
    fontWeight: "600",
  },
  tableCellLocation: {
    flex: 1.8,
  },
  tableCellDate: {
    width: 68,
  },
  tableStatusChip: {
    width: 62,
    paddingHorizontal: 2,
    paddingVertical: 3,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  tableStatusText: {
    fontSize: 9,
    fontWeight: "700",
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  tableHeaderCell: {
    fontSize: 11,
    fontWeight: "700",
    color: "#fff",
  },
  tableHeaderSl: {
    width: 28,
  },
  tableHeaderName: {
    flex: 2.5,
  },
  tableHeaderLocation: {
    flex: 1.8,
  },
  tableHeaderDate: {
    width: 68,
  },
  tableHeaderStatus: {
    width: 62,
    textAlign: 'center',
  },
});

// ─── Merchant card ────────────────────────────────────────────────────────────────
function MerchantCard({ merchant, isDarkMode, onViewDetails }) {
  const pressScale = useRef(new Animated.Value(1)).current;
  const s          = STATUS_MAP[merchant.status] ?? STATUS_MAP.pending;
  const cardBg     = isDarkMode ? "rgba(255,255,255,0.04)" : "#fff";
  const cardBorder = isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const score      = parseFloat(merchant.face_match_score || 0);
  const scoreColor = score >= 90 ? "#00b894" : score >= 75 ? "#f59e0b" : "#ef4444";
  const bizName    = merchant.merchant_display_name_en || "Unnamed";
  const ownerName  = merchant.applicant_name || "";

  return (
    <Animated.View style={{ transform: [{ scale: pressScale }], marginBottom: 12 }}>
      <Pressable
        onPressIn={() => Animated.spring(pressScale, { toValue: 0.975, stiffness: 280, damping: 18, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(pressScale, { toValue: 1,    stiffness: 280, damping: 18, useNativeDriver: true }).start()}
        onPress={onViewDetails}
        android_ripple={{ color: "rgba(0,0,0,0.04)" }}
      >
        <View style={[mc.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <View style={[mc.stripe, { backgroundColor: s.color }]} />
          <View style={mc.inner}>
            <View style={mc.top}>
              <View style={[mc.avatar, { backgroundColor: isDarkMode ? s.darkBg : s.bg }]}>
                <Text style={[mc.avatarTxt, { color: s.color }]}>{bizName.slice(0, 2).toUpperCase()}</Text>
              </View>
              <View style={mc.meta}>
                <Text style={[mc.biz,   { color: isDarkMode ? "#f5f5f5" : "#111" }]} numberOfLines={1}>{bizName}</Text>
                <Text style={[mc.owner, { color: isDarkMode ? "rgba(255,255,255,0.44)" : "rgba(0,0,0,0.44)" }]} numberOfLines={1}>{ownerName}</Text>
              </View>
              <View style={[mc.badge, { backgroundColor: isDarkMode ? s.darkBg : s.bg }]}>
                <Ionicons name={s.icon} size={11} color={s.color} />
                <Text style={[mc.badgeTxt, { color: s.color }]}>{s.label}</Text>
              </View>
            </View>
            <View style={mc.chips}>
              {[
                { icon: "calendar-outline", val: merchant.submitted_date ? new Date(merchant.submitted_date).toLocaleDateString() : "N/A" },
                { icon: "briefcase-outline", val: merchant.organization_type || "N/A" },
              ].map((c, i) => (
                <View key={i} style={[mc.chip, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)", borderColor: isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)" }]}>
                  <Ionicons name={c.icon} size={10} color={isDarkMode ? "rgba(255,255,255,0.38)" : "rgba(0,0,0,0.33)"} />
                  <Text style={[mc.chipTxt, { color: isDarkMode ? "rgba(255,255,255,0.44)" : "rgba(0,0,0,0.44)" }]}>{c.val}</Text>
                </View>
              ))}
            </View>
            <View style={[mc.mid, { borderTopColor: isDarkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)" }]}>
              <View style={mc.walletRow}>
                <Ionicons name="phone-portrait-outline" size={12} color={isDarkMode ? "rgba(255,255,255,0.30)" : "rgba(0,0,0,0.28)"} />
                <Text style={[mc.walletTxt, { color: isDarkMode ? "rgba(255,255,255,0.40)" : "rgba(0,0,0,0.40)" }]}>{merchant.wallet_number || "N/A"}</Text>
              </View>
              <View style={mc.scoreRow}>
                <View style={[mc.scoreDot, { backgroundColor: scoreColor }]} />
                <Text style={[mc.scoreTxt, { color: scoreColor }]}>{score}% match</Text>
              </View>
            </View>
            {merchant.status === "rejected" && (
              <View style={[mc.rejectSnip, { backgroundColor: "rgba(239,68,68,0.08)", borderColor: "rgba(239,68,68,0.22)" }]}>
                <Ionicons name="alert-circle-outline" size={12} color="#ef4444" />
                <Text style={mc.rejectTxt} numberOfLines={1}>{merchant.reject_reason || "Rejected"}</Text>
              </View>
            )}
            <View style={[mc.footer, { borderTopColor: isDarkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)" }]}>
              <View style={[mc.typePill, { backgroundColor: isDarkMode ? "rgba(192,0,26,0.18)" : "rgba(192,0,26,0.08)" }]}>
                <Text style={mc.typePillTxt}>{merchant.merchant_type || "N/A"}</Text>
              </View>
              <Pressable onPress={onViewDetails} style={[mc.viewBtn, { backgroundColor: isDarkMode ? s.darkBg : s.bg, borderColor: s.color + "38" }]}>
                <Ionicons name="eye-outline" size={13} color={s.color} />
                <Text style={[mc.viewBtnTxt, { color: s.color }]}>View Details</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const mc = StyleSheet.create({
  card:       { flexDirection: "row", borderRadius: 18, borderWidth: 1, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  stripe:     { width: 4 },
  inner:      { flex: 1, padding: 13 },
  top:        { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 11 },
  avatar:     { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  avatarTxt:  { fontSize: 13, fontWeight: "800" },
  meta:       { flex: 1 },
  biz:        { fontSize: 14, fontWeight: "700" },
  owner:      { fontSize: 11, fontWeight: "500", marginTop: 2 },
  badge:      { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  badgeTxt:   { fontSize: 10, fontWeight: "700" },
  chips:      { flexDirection: "row", gap: 6, flexWrap: "wrap", marginBottom: 10 },
  chip:       { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 7, borderWidth: 0.5 },
  chipTxt:    { fontSize: 10, fontWeight: "500" },
  mid:        { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 9, borderTopWidth: StyleSheet.hairlineWidth, marginBottom: 9 },
  walletRow:  { flexDirection: "row", alignItems: "center", gap: 4 },
  walletTxt:  { fontSize: 11, fontWeight: "500" },
  scoreRow:   { flexDirection: "row", alignItems: "center", gap: 4 },
  scoreDot:   { width: 6, height: 6, borderRadius: 3 },
  scoreTxt:   { fontSize: 11, fontWeight: "600" },
  rejectSnip: { flexDirection: "row", alignItems: "center", gap: 5, padding: 8, borderRadius: 10, borderWidth: 1, marginBottom: 9 },
  rejectTxt:  { flex: 1, fontSize: 11, fontWeight: "600", color: "#ef4444" },
  footer:     { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 9, borderTopWidth: StyleSheet.hairlineWidth },
  typePill:   { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  typePillTxt:{ fontSize: 10, fontWeight: "700", color: "#c0001a" },
  viewBtn:    { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  viewBtnTxt: { fontSize: 12, fontWeight: "700" },
});

// ─── Filter tab ───────────────────────────────────────────────────────────────
function FilterTab({ label, count, active, color, onPress, isDarkMode }) {
  const sc = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={[ft.wrap, { transform: [{ scale: sc }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => Animated.spring(sc, { toValue: 0.93, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(sc, { toValue: 1,    useNativeDriver: true }).start()}
      >
        <View style={[ft.tab, active
          ? { backgroundColor: color + (isDarkMode ? "28" : "14"), borderColor: color + "55", borderWidth: 1.5 }
          : { backgroundColor: isDarkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)", borderColor: "transparent", borderWidth: 1.5 },
        ]}>
          <Text style={[ft.count, { color: active ? color : (isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.33)") }]}>{count}</Text>
          <Text style={[ft.label, { color: active ? color : (isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.33)") }]}>{label}</Text>
          {active && <View style={[ft.dot, { backgroundColor: color }]} />}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const ft = StyleSheet.create({
  wrap:  { flex: 1, padding: 3 },
  tab:   { alignItems: "center", paddingVertical: 8, paddingHorizontal: 2, borderRadius: 14, gap: 1 },
  count: { fontSize: 17, fontWeight: "800", lineHeight: 21 },
  label: { fontSize: 8, fontWeight: "600", letterSpacing: 0.2 },
  dot:   { width: 4, height: 4, borderRadius: 2, marginTop: 2 },
});

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function MerchantList() {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();

  const [refreshing,   setRefreshing]   = useState(false);
  const [searchQuery,  setSearchQuery]  = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [merchants,    setMerchants]    = useState([]);
  const [selected,     setSelected]     = useState(null);
  const [showDetail,   setShowDetail]   = useState(false);
  const [isLoading,    setIsLoading]    = useState(true);
  const [viewMode,     setViewMode]     = useState("card"); // "card" or "table"
  const pageFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const checkForSelectedApplication = async () => {
      try {
        const selectedId = await AsyncStorage.getItem('selectedApplicationId');
        if (selectedId && merchants.length > 0) {
          console.log('🔍 Found selected application ID:', selectedId);
          await AsyncStorage.removeItem('selectedApplicationId');
          const selectedMerchant = merchants.find(m => m.application_id === selectedId);
          if (selectedMerchant) {
            setSelected(selectedMerchant);
            setShowDetail(true);
          }
        }
      } catch (error) {
        console.error('Error checking selected application:', error);
      }
    };
    
    checkForSelectedApplication();
  }, [merchants]);

  const loadMerchants = async () => {
    try {
      const result = await ConnectionApi.getMyApplications();
      setMerchants(result.success && result.data?.applications ? result.data.applications : []);
    } catch { setMerchants([]); }
  };

  useEffect(() => {
    (async () => {
      await loadMerchants();
      setIsLoading(false);
      Animated.timing(pageFade, { toValue: 1, duration: 420, useNativeDriver: true }).start();
    })();
  }, []);

  const onRefresh = async () => { setRefreshing(true); await loadMerchants(); setRefreshing(false); };

  const filtered = merchants.filter(m => {
    const q   = searchQuery.toLowerCase();
    const mQ  = [m.merchant_display_name_en, m.applicant_name, m.wallet_number, m.application_id].some(v => (v || "").toLowerCase().includes(q));
    const mF  = filterStatus === "all" || m.status === filterStatus;
    return mQ && mF;
  });

  const stats = {
    all:      merchants.length,
    pending:  merchants.filter(m => m.status === "pending").length,
    approved: merchants.filter(m => m.status === "approved").length,
    rejected: merchants.filter(m => m.status === "rejected").length,
    returned: merchants.filter(m => m.status === "returned").length,
  };

  const bg     = isDarkMode ? "#0a0000" : "#f3f0f0";
  const border = isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";

  return (
  <View style={[root.wrap, { backgroundColor: bg }]}>
    <Navbar title="Merchants" showBack={false} />

    {/* Header Section - Always visible, no animation */}
    <View style={root.header}>
      <View>
        <Text style={[root.title, { color: isDarkMode ? "#fff" : "#111" }]}>Merchant List</Text>
        <Text style={[root.sub, { color: isDarkMode ? "rgba(255,255,255,0.36)" : "rgba(0,0,0,0.36)" }]}>{merchants.length} total applications</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {/* View Toggle Button */}
        <Pressable 
          onPress={() => setViewMode(viewMode === "card" ? "table" : "card")} 
          style={({ pressed }) => [{ opacity: pressed ? 0.84 : 1, borderRadius: 22, overflow: "hidden" }]}
        >
          <LinearGradient colors={["#c0001a","#8b0000"]} style={[root.addBtn, { width: 44 }]}>
            <Ionicons name={viewMode === "card" ? "grid-outline" : "list-outline"} size={20} color="#fff" />
          </LinearGradient>
        </Pressable>
        {/* Add Button */}
        <Pressable onPress={() => router.push("/AddMerchant")} style={({ pressed }) => [{ opacity: pressed ? 0.84 : 1, borderRadius: 22, overflow: "hidden" }]}>
          <LinearGradient colors={["#c0001a","#8b0000"]} style={root.addBtn}>
            <Ionicons name="add" size={22} color="#fff" />
          </LinearGradient>
        </Pressable>
      </View>
    </View>

    {/* Filter Row - Always visible */}
    <View style={root.filterRow}>
      <FilterTab label="All" count={stats.all} active={filterStatus==="all"} color="#c0001a" onPress={()=>setFilterStatus("all")} isDarkMode={isDarkMode} />
      <FilterTab label="Pending" count={stats.pending} active={filterStatus==="pending"} color="#f59e0b" onPress={()=>setFilterStatus("pending")} isDarkMode={isDarkMode} />
      <FilterTab label="Approved" count={stats.approved} active={filterStatus==="approved"} color="#00b894" onPress={()=>setFilterStatus("approved")} isDarkMode={isDarkMode} />
      <FilterTab label="Rejected" count={stats.rejected} active={filterStatus==="rejected"} color="#ef4444" onPress={()=>setFilterStatus("rejected")} isDarkMode={isDarkMode} />
      <FilterTab label="Returned" count={stats.returned} active={filterStatus==="returned"} color="#8B5CF6" onPress={()=>setFilterStatus("returned")} isDarkMode={isDarkMode} />
    </View>

    {/* Search Bar - Always visible */}
    <View style={root.searchWrap}>
      <View style={[root.searchBar, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.06)" : "#fff", borderColor: border }]}>
        <Ionicons name="search-outline" size={17} color={isDarkMode ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.26)"} />
        <TextInput
          placeholder="Search name, owner, wallet or ID…"
          placeholderTextColor={isDarkMode ? "rgba(255,255,255,0.24)" : "rgba(0,0,0,0.24)"}
          style={[root.searchInput, { color: isDarkMode ? "#fff" : "#111" }]}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
            <Ionicons name="close-circle" size={16} color={isDarkMode ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.24)"} />
          </Pressable>
        )}
      </View>
      {searchQuery.length > 0 && (
        <Text style={[root.resultCount, { color: isDarkMode ? "rgba(255,255,255,0.36)" : "rgba(0,0,0,0.36)" }]}>
          {filtered.length} result{filtered.length !== 1 ? "s" : ""}
        </Text>
      )}
    </View>

    {/* List Area - Loading spinner shows immediately */}
    {isLoading ? (
      <MerchantsLoadingSpinner isDarkMode={isDarkMode} />
    ) : (
      <>
        {viewMode === "card" ? (
          <ScrollView
            contentContainerStyle={[root.list, { paddingBottom: 110 }]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#c0001a" colors={["#c0001a"]} />}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {filtered.length === 0 ? (
              <View style={root.empty}>
                <Ionicons name="search-outline" size={52} color={isDarkMode ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.13)"} />
                <Text style={[root.emptyTxt, { color: isDarkMode ? "rgba(255,255,255,0.30)" : "rgba(0,0,0,0.30)" }]}>
                  {searchQuery ? "No results found" : "No merchants yet"}
                </Text>
              </View>
            ) : (
              filtered.map(m => (
                <MerchantCard
                  key={m.application_id || m.id}
                  merchant={m}
                  isDarkMode={isDarkMode}
                  onViewDetails={() => { setSelected(m); setShowDetail(true); }}
                />
              ))
            )}
          </ScrollView>
        ) : (
          <ScrollView
            contentContainerStyle={[root.list, { paddingBottom: 110 }]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#c0001a" colors={["#c0001a"]} />}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {filtered.length === 0 ? (
              <View style={root.empty}>
                <Ionicons name="search-outline" size={52} color={isDarkMode ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.13)"} />
                <Text style={[root.emptyTxt, { color: isDarkMode ? "rgba(255,255,255,0.30)" : "rgba(0,0,0,0.30)" }]}>
                  {searchQuery ? "No results found" : "No merchants yet"}
                </Text>
              </View>
            ) : (
              <>
                <TableHeader isDarkMode={isDarkMode} />
                {filtered.map((m, idx) => (
                  <TableRow
                    key={m.application_id || m.id}
                    merchant={m}
                    index={idx}
                    isDarkMode={isDarkMode}
                    onPress={() => { setSelected(m); setShowDetail(true); }}
                  />
                ))}
              </>
            )}
          </ScrollView>
        )}
      </>
    )}

    <BottomNavbar />
    
    {/* Use the new ApplicationDetailsModal */}
    <ApplicationDetailsModal 
      merchant={selected} 
      visible={showDetail} 
      onClose={() => setShowDetail(false)} 
      isDarkMode={isDarkMode} 
      theme={theme} 
    />
  </View>
);
}

const root = StyleSheet.create({
  wrap:        { flex: 1 },
  header:      { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10 },
  title:       { fontSize: 24, fontWeight: "800", letterSpacing: -0.3 },
  sub:         { fontSize: 12, marginTop: 2 },
  addBtn:      { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22 },
  filterRow:   { flexDirection: "row", paddingHorizontal: 12, paddingBottom: 6 },
  searchWrap:  { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 4 },
  searchBar:   { flexDirection: "row", alignItems: "center", gap: 9, borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, height: 45 },
  searchInput: { flex: 1, fontSize: 14, fontWeight: "500", paddingVertical: 0 },
  resultCount: { fontSize: 11, marginTop: 5, marginLeft: 4 },
  list:        { paddingHorizontal: 14, paddingTop: 12 },
  empty:       { alignItems: "center", paddingTop: 80, gap: 12 },
  emptyTxt:    { fontSize: 14, fontWeight: "600" },
  
  loadingContainer: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center", 
    minHeight: 300, 
    paddingVertical: 60 
  },
  loadingSpinner: { 
    width: 60, 
    height: 60 
  },
  loadingText: { 
    marginTop: 12, 
    fontSize: 13, 
    fontWeight: "500", 
    letterSpacing: 0.3 
  },
});