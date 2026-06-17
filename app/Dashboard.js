// app/Dashboard.js - HERO BANNER INSTANT (NO ANIMATION DELAY)
import {
  View, Text, StyleSheet, ScrollView, Pressable, RefreshControl,
  Animated, Easing, Dimensions, StatusBar, TextInput, Modal,
  Linking, Image,
} from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect, useCallback, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import Navbar from "../components/Navbar";
import BottomNavbar from "../components/BottomNavbar";
import { useTheme } from "../constants/ThemeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ConnectionApi from '../services/ConnectionApi';

const { width } = Dimensions.get("window");

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS = {
  approved: { color: "#00b894", bg: "rgba(0,184,148,0.12)", label: "Approved", icon: "checkmark-circle", darkBg: "rgba(0,184,148,0.18)" },
  pending:  { color: "#f39c12", bg: "rgba(243,156,18,0.12)",  label: "Pending",  icon: "time",             darkBg: "rgba(243,156,18,0.18)" },
  rejected: { color: "#e74c3c", bg: "rgba(231,76,60,0.12)",   label: "Rejected", icon: "close-circle",     darkBg: "rgba(231,76,60,0.18)" },
  returned: { color: "#8B5CF6", bg: "rgba(139,92,246,0.12)",   label: "Returned", icon: "return-down-back", darkBg: "rgba(139,92,246,0.18)" },
};

// Format relative time
const formatRelativeTime = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just Now';
  if (diffMins < 60) return `${diffMins}M`;
  if (diffHours < 24) return `${diffHours}H`;
  if (diffDays < 7) return `${diffDays}D`;
  return date.toLocaleDateString();
};

// Get status time based on status
const getStatusTime = (merchant) => {
  if (merchant.status === 'approved' && merchant.approved_date) {
    return { label: 'Approved', date: merchant.approved_date };
  }
  if (merchant.status === 'rejected' && merchant.submitted_date) {
    return { label: 'Rejected', date: merchant.submitted_date };
  }
  if (merchant.status === 'returned' && merchant.submitted_date) {
    return { label: 'Returned', date: merchant.submitted_date };
  }
  return { label: 'Submitted', date: merchant.submitted_date };
};

// Handle phone call
const handleCallPress = (phoneNumber) => {
  if (phoneNumber) {
    Linking.openURL(`tel:${phoneNumber}`);
  }
};

// ─── Recent Applications Loading Spinner ─────────────────────────────────────
function RecentApplicationsLoading({ isDarkMode }) {
  return (
    <View style={styles.recentLoadingContainer}>
      <Image
        source={require('../assets/logo/LoadingSpinner.gif')}
        style={styles.recentLoadingSpinner}
        resizeMode="contain"
      />
      <Text style={[styles.recentLoadingText, { color: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)' }]}>
        Loading applications...
      </Text>
    </View>
  );
}

// ─── Compact Recent Application Card with Address & Phone ─────────────────────
function CompactRecentCard({ merchant, index, isDarkMode, onViewDetails }) {
  const anim = useRef(new Animated.Value(0)).current;
  const slideX = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(index * 60),
      Animated.parallel([
        Animated.timing(anim, { toValue: 1, duration: 350, easing: Easing.out(Easing.exp), useNativeDriver: true }),
        Animated.timing(slideX, { toValue: 0, duration: 350, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const s = STATUS[merchant.status] ?? STATUS.pending;
  const businessName = merchant.merchant_display_name_en || 'Unnamed Business';
  const statusTime = getStatusTime(merchant);
  const timeAgo = formatRelativeTime(statusTime.date);
  
  const formatFullDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true 
    });
  };
  
  const fullDateTime = formatFullDateTime(statusTime.date);
  
  const addressParts = [];
  if (merchant.business_address?.address) addressParts.push(merchant.business_address.address);
  if (merchant.business_address?.thana) addressParts.push(merchant.business_address.thana);
  if (merchant.business_address?.district) addressParts.push(merchant.business_address.district);
  if (merchant.business_address?.post_code) addressParts.push(merchant.business_address.post_code);
  
  let fullAddress = addressParts.join(', ');
  if (!fullAddress && merchant.registered_address?.address) {
    const regParts = [];
    if (merchant.registered_address.address) regParts.push(merchant.registered_address.address);
    if (merchant.registered_address.thana) regParts.push(merchant.registered_address.thana);
    if (merchant.registered_address.district) regParts.push(merchant.registered_address.district);
    if (merchant.registered_address.post_code) regParts.push(merchant.registered_address.post_code);
    fullAddress = regParts.join(', ');
  }
  
  if (fullAddress && !fullAddress.toLowerCase().includes('bangladesh')) {
    fullAddress = `${fullAddress}, Bangladesh`;
  }
  
  const mobileNumber = merchant.wallet_number || merchant.emergency_contact || 'N/A';

  const getStatusLabel = () => {
    if (merchant.status === 'approved') return 'Approved';
    if (merchant.status === 'rejected') return 'Rejected';
    if (merchant.status === 'returned') return 'Returned';
    return 'Submitted';
  };

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateX: slideX }], marginBottom: 10 }}>
      <Pressable
        onPress={() => onViewDetails(merchant)}
        style={({ pressed }) => [
          styles.compactCard,
          {
            backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#fff',
            borderColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
      >
        <View style={[styles.compactStatusDot, { backgroundColor: s.color }]} />

        <View style={styles.compactCardContent}>
          <View style={styles.compactHeaderRow}>
            <View style={[styles.compactAvatar, { backgroundColor: s.bg }]}>
              <Text style={[styles.compactAvatarText, { color: s.color }]}>
                {businessName.slice(0, 2).toUpperCase()}
              </Text>
            </View>
            
            <View style={styles.compactInfo}>
              <Text style={[styles.compactBusinessName, { color: isDarkMode ? '#fff' : '#1a0000' }]} numberOfLines={1}>
                {businessName}
              </Text>
              <Text style={[styles.compactAppId, { color: isDarkMode ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)' }]}>
                ID: {merchant.application_id}
              </Text>
            </View>

            <View style={[styles.compactStatusBadge, { backgroundColor: s.bg }]}>
              <Ionicons name={s.icon} size={10} color={s.color} />
              <Text style={[styles.compactStatusText, { color: s.color }]}>{s.label}</Text>
            </View>
          </View>

          <View style={styles.compactAddressRow}>
            <Ionicons name="location-outline" size={12} color={isDarkMode ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)'} />
            <Text style={[styles.compactAddressText, { color: isDarkMode ? 'rgba(255,255,255,0.50)' : 'rgba(0,0,0,0.50)' }]} numberOfLines={2}>
              {fullAddress || 'Address not available'}
            </Text>
          </View>

          <View style={styles.compactFooterRow}>
            <View style={styles.compactTimeContainer}>
              <Ionicons name="time-outline" size={11} color={isDarkMode ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)'} />
              <Text style={[styles.compactTimeText, { color: isDarkMode ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)' }]}>
                {getStatusLabel()} {timeAgo}
              </Text>
            </View>

            <View style={styles.compactDivider}>
              <Text style={[styles.compactDividerText, { color: isDarkMode ? 'rgba(255,255,255,0.20)' : 'rgba(0,0,0,0.20)' }]}>|</Text>
            </View>

            <View style={styles.compactDateTimeContainer}>
              <Ionicons name="calendar-outline" size={10} color={isDarkMode ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)'} />
              <Text style={[styles.compactDateTimeText, { color: isDarkMode ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)' }]}>
                {fullDateTime}
              </Text>
            </View>

            <View style={styles.compactSpacer} />

            {mobileNumber !== 'N/A' && (
              <Pressable
                onPress={() => handleCallPress(mobileNumber)}
                style={({ pressed }) => [
                  styles.compactCallBtn,
                  { backgroundColor: s.color + '10', borderColor: s.color + '20' },
                  pressed && styles.compactCallBtnPressed
                ]}
              >
                <Ionicons name="call-outline" size={11} color={s.color} />
                <Text style={[styles.compactCallText, { color: s.color }]} numberOfLines={1}>
                  {mobileNumber}
                </Text>
              </Pressable>
            )}

            <View style={[styles.compactArrow, { backgroundColor: s.color + '10' }]}>
              <Ionicons name="arrow-forward" size={12} color={s.color} />
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Detail row helper ────────────────────────────────────────────────────────
function DetailRow({ icon, label, value, isDarkMode, accent }) {
  if (!value) return null;
  return (
    <View style={detailStyles.row}>
      <View style={[detailStyles.iconWrap, { backgroundColor: isDarkMode ? "rgba(192,0,26,0.15)" : "rgba(192,0,26,0.08)" }]}>
        <Ionicons name={icon} size={14} color="#c0001a" />
      </View>
      <View style={detailStyles.rowContent}>
        <Text style={[detailStyles.rowLabel, { color: isDarkMode ? "rgba(255,255,255,0.40)" : "rgba(0,0,0,0.40)" }]}>
          {label}
        </Text>
        <Text style={[detailStyles.rowValue, { color: accent ? "#c0001a" : (isDarkMode ? "#fff" : "#1a0000") }]} numberOfLines={2}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const detailStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", marginBottom: 12, gap: 10 },
  iconWrap: { width: 30, height: 30, borderRadius: 9, alignItems: "center", justifyContent: "center", marginTop: 1 },
  rowContent: { flex: 1 },
  rowLabel: { fontSize: 10, fontWeight: "600", letterSpacing: 0.3, textTransform: "uppercase", marginBottom: 2 },
  rowValue: { fontSize: 13, fontWeight: "600", lineHeight: 18 },
});

// ─── Section header inside modal ──────────────────────────────────────────────
function ModalSection({ title, isDarkMode, children }) {
  return (
    <View style={modalStyles.section}>
      <View style={modalStyles.sectionHeader}>
        <View style={[modalStyles.sectionAccent, { backgroundColor: "#c0001a" }]} />
        <Text style={[modalStyles.sectionTitle, { color: isDarkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)" }]}>
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}

const modalStyles = StyleSheet.create({
  section: { marginBottom: 20 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  sectionAccent: { width: 3, height: 14, borderRadius: 2 },
  sectionTitle: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
});

// ─── Detail Modal ─────────────────────────────────────────────────────────────
function MerchantDetailModal({ merchant, visible, onClose, isDarkMode }) {
  const s = merchant ? (STATUS[merchant.status] ?? STATUS.pending) : STATUS.pending;
  const slideAnim = useRef(new Animated.Value(80)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, damping: 22, stiffness: 180, useNativeDriver: true }),
      ]).start();
    } else {
      slideAnim.setValue(80);
      fadeAnim.setValue(0);
    }
  }, [visible]);

  if (!merchant) return null;

  const cardBg = isDarkMode ? "#130000" : "#fff";
  const divBg  = isDarkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[mdStyles.overlay, { opacity: fadeAnim }]}>
        <BlurView intensity={isDarkMode ? 50 : 65} tint={isDarkMode ? "dark" : "light"} style={StyleSheet.absoluteFillObject} />
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />

        <Animated.View style={[mdStyles.sheet, { backgroundColor: cardBg, transform: [{ translateY: slideAnim }] }]}>
          <View style={[mdStyles.handle, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.12)" }]} />

          <View style={mdStyles.header}>
            <View style={mdStyles.headerLeft}>
              <View style={[mdStyles.avatarCircle, { backgroundColor: s.bg }]}>
                <Text style={[mdStyles.avatarText, { color: s.color }]}>
                  {merchant.merchant_display_name_en?.slice(0, 2).toUpperCase() || 'NA'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[mdStyles.headerName, { color: isDarkMode ? "#fff" : "#1a0000" }]} numberOfLines={1}>
                  {merchant.merchant_display_name_en || 'Unnamed'}
                </Text>
                <Text style={[mdStyles.headerSub, { color: isDarkMode ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.45)" }]}>
                  {merchant.application_id} · {merchant.organization_type || 'N/A'}
                </Text>
              </View>
            </View>
            <View style={[mdStyles.statusChip, { backgroundColor: s.bg }]}>
              <Ionicons name={s.icon} size={12} color={s.color} />
              <Text style={[mdStyles.statusChipText, { color: s.color }]}>{s.label}</Text>
            </View>
          </View>

          {merchant.status === "rejected" && (
            <View style={[mdStyles.rejectBanner, { backgroundColor: "rgba(231,76,60,0.10)", borderColor: "rgba(231,76,60,0.25)" }]}>
              <Ionicons name="alert-circle" size={16} color="#e74c3c" />
              <View style={{ flex: 1 }}>
                <Text style={mdStyles.rejectTitle}>{merchant.reject_reason || 'Rejected'}</Text>
                <Text style={mdStyles.rejectDetail}>{merchant.reject_details || 'No details provided'}</Text>
              </View>
            </View>
          )}

          {merchant.status === "approved" && (
            <View style={[mdStyles.approvedBanner, { backgroundColor: "rgba(0,184,148,0.10)", borderColor: "rgba(0,184,148,0.25)" }]}>
              <Ionicons name="checkmark-circle" size={16} color="#00b894" />
              <Text style={mdStyles.approvedText}>Approved</Text>
            </View>
          )}

          {merchant.status === "returned" && (
            <View style={[mdStyles.returnedBanner, { backgroundColor: "rgba(139,92,246,0.10)", borderColor: "rgba(139,92,246,0.25)" }]}>
              <Ionicons name="return-down-back" size={16} color="#8B5CF6" />
              <View style={{ flex: 1 }}>
                <Text style={mdStyles.returnedTitle}>Returned for Correction</Text>
                <Text style={mdStyles.returnedDetail}>{merchant.return_reason || 'Application needs corrections. Please review and resubmit.'}</Text>
              </View>
            </View>
          )}

          <ScrollView showsVerticalScrollIndicator={false} style={mdStyles.body} contentContainerStyle={{ paddingBottom: 32 }}>

            <View style={[mdStyles.faceMatchCard, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(192,0,26,0.04)", borderColor: isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(192,0,26,0.12)" }]}>
              <View style={mdStyles.faceMatchRow}>
                <Ionicons name="scan-outline" size={16} color="#c0001a" />
                <Text style={[mdStyles.faceMatchLabel, { color: isDarkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)" }]}>Face Match Score</Text>
                <Text style={[mdStyles.faceMatchScore, { color: (merchant.face_match_score || 0) >= 90 ? "#00b894" : (merchant.face_match_score || 0) >= 75 ? "#f39c12" : "#e74c3c" }]}>
                  {merchant.face_match_score || 0}%
                </Text>
              </View>
              <View style={[mdStyles.faceMatchTrack, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.08)" }]}>
                <View style={[mdStyles.faceMatchFill, {
                  width: `${merchant.face_match_score || 0}%`,
                  backgroundColor: (merchant.face_match_score || 0) >= 90 ? "#00b894" : (merchant.face_match_score || 0) >= 75 ? "#f39c12" : "#e74c3c",
                }]} />
              </View>
            </View>

            <View style={[mdStyles.divider, { backgroundColor: divBg }]} />

            <ModalSection title="Pre-validation" isDarkMode={isDarkMode}>
              <DetailRow icon="phone-portrait-outline" label="Wallet Number"   value={merchant.wallet_number} isDarkMode={isDarkMode} />
              <DetailRow icon="cellular-outline"        label="MNO"             value={merchant.mno} isDarkMode={isDarkMode} />
              <DetailRow icon="card-outline"            label="NID Number"      value={merchant.nid_number} isDarkMode={isDarkMode} />
            </ModalSection>

            <View style={[mdStyles.divider, { backgroundColor: divBg }]} />

            <ModalSection title="Business details" isDarkMode={isDarkMode}>
              <DetailRow icon="storefront-outline"      label="Shop Name"         value={merchant.shop_name || merchant.merchant_display_name_en} isDarkMode={isDarkMode} />
              <DetailRow icon="business-outline"        label="Organisation Type" value={merchant.organization_type} isDarkMode={isDarkMode} />
              <DetailRow icon="document-outline"        label="Trade License"     value={merchant.trade_license_no} isDarkMode={isDarkMode} />
              <DetailRow icon="location-outline"        label="Address"           value={merchant.registered_address?.address} isDarkMode={isDarkMode} />
              <DetailRow icon="mail-outline"            label="Email"             value={merchant.email} isDarkMode={isDarkMode} />
            </ModalSection>

            <View style={[mdStyles.divider, { backgroundColor: divBg }]} />

            <ModalSection title="Merchant config" isDarkMode={isDarkMode}>
              <DetailRow icon="layers-outline"          label="Merchant Type"     value={merchant.merchant_type} isDarkMode={isDarkMode} />
              <DetailRow icon="grid-outline"            label="Category"          value={merchant.merchant_category} isDarkMode={isDarkMode} />
              <DetailRow icon="card-outline"            label="Bank Account"      value={merchant.bank_accounts?.[0]?.bank_name} isDarkMode={isDarkMode} />
              <DetailRow icon="trending-up-outline"     label="Settlement Rate"   value={merchant.settlement_rate} isDarkMode={isDarkMode} accent />
            </ModalSection>

            <View style={[mdStyles.divider, { backgroundColor: divBg }]} />

            <ModalSection title="Introducer & nominee" isDarkMode={isDarkMode}>
              <DetailRow icon="person-outline"          label="Introducer"        value={merchant.introducer_name} isDarkMode={isDarkMode} />
              <DetailRow icon="people-outline"          label="Nominee"           value={merchant.nominees?.[0]?.name} isDarkMode={isDarkMode} />
            </ModalSection>

            <View style={[mdStyles.divider, { backgroundColor: divBg }]} />

            <ModalSection title="Documents" isDarkMode={isDarkMode}>
              <View style={mdStyles.docsWrap}>
                {(merchant.documents || []).map((doc, i) => (
                  <View key={i} style={[mdStyles.docChip, { backgroundColor: isDarkMode ? "rgba(192,0,26,0.15)" : "rgba(192,0,26,0.07)", borderColor: isDarkMode ? "rgba(192,0,26,0.25)" : "rgba(192,0,26,0.15)" }]}>
                    <Ionicons name="document-attach-outline" size={12} color="#c0001a" />
                    <Text style={[mdStyles.docChipText, { color: "#c0001a" }]}>{doc.doc_type}</Text>
                  </View>
                ))}
              </View>
            </ModalSection>

          </ScrollView>

          <View style={[mdStyles.footer, { borderTopColor: divBg }]}>
            <Pressable onPress={onClose} style={({ pressed }) => [mdStyles.closeBtn, { opacity: pressed ? 0.8 : 1 }]}>
              <LinearGradient colors={["#c0001a", "#8b0000"]} style={mdStyles.closeBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Ionicons name="close" size={16} color="#fff" />
                <Text style={mdStyles.closeBtnText}>Close</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const mdStyles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    maxHeight: "90%",
    shadowColor: "#000", shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.18, shadowRadius: 20, elevation: 12,
  },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: "center", marginTop: 12, marginBottom: 4 },

  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 16, gap: 12 },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  avatarCircle: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 15, fontWeight: "800" },
  headerName: { fontSize: 16, fontWeight: "800", letterSpacing: 0.1 },
  headerSub:  { fontSize: 11, fontWeight: "500", marginTop: 2 },
  statusChip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusChipText: { fontSize: 11, fontWeight: "700" },

  rejectBanner:  { flexDirection: "row", alignItems: "flex-start", gap: 10, marginHorizontal: 20, marginBottom: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  rejectTitle:   { fontSize: 12, fontWeight: "700", color: "#e74c3c", marginBottom: 2 },
  rejectDetail:  { fontSize: 11, color: "#e74c3c", lineHeight: 15, opacity: 0.85 },
  approvedBanner:{ flexDirection: "row", alignItems: "center", gap: 10, marginHorizontal: 20, marginBottom: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  approvedText:  { fontSize: 12, fontWeight: "600", color: "#00b894", flex: 1 },
  returnedBanner: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginHorizontal: 20, marginBottom: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  returnedTitle: { fontSize: 12, fontWeight: "700", color: "#8B5CF6", marginBottom: 2 },
  returnedDetail: { fontSize: 11, color: "#8B5CF6", lineHeight: 15, opacity: 0.85 },

  faceMatchCard: { marginHorizontal: 20, marginBottom: 16, padding: 14, borderRadius: 14, borderWidth: 1 },
  faceMatchRow:  { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  faceMatchLabel:{ flex: 1, fontSize: 11, fontWeight: "600", letterSpacing: 0.3, textTransform: "uppercase" },
  faceMatchScore:{ fontSize: 15, fontWeight: "800" },
  faceMatchTrack:{ height: 5, borderRadius: 3, overflow: "hidden" },
  faceMatchFill: { height: "100%", borderRadius: 3 },

  divider: { height: 1, marginHorizontal: 20, marginBottom: 20 },
  body: { paddingHorizontal: 20, paddingTop: 8 },

  docsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  docChip:  { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  docChipText: { fontSize: 11, fontWeight: "600" },

  footer: { paddingHorizontal: 20, paddingVertical: 14, borderTopWidth: 1 },
  closeBtn: { borderRadius: 14, overflow: "hidden" },
  closeBtnGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  closeBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatBox({ number, label, icon, color, delay, isDarkMode }) {
  const anim  = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(anim,  { toValue: 1, duration: 400, easing: Easing.out(Easing.exp), useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, damping: 12, stiffness: 120, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);
  return (
    <Animated.View style={[styles.statBox, { opacity: anim, transform: [{ scale }], backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.92)", borderColor: isDarkMode ? "rgba(255,100,100,0.12)" : "rgba(0,0,0,0.06)" }]}>
      <View style={[styles.statIconWrap, { backgroundColor: color + "22" }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[styles.statNumber, { color: isDarkMode ? "#fff" : "#1a0000" }]}>{number}</Text>
      <Text style={[styles.statLabel,  { color: isDarkMode ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.45)" }]}>{label}</Text>
    </Animated.View>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const router = useRouter();
  const { isDarkMode } = useTheme();

  const [refreshing, setRefreshing] = useState(false);
  const [officerName, setOfficerName] = useState("Field Officer");
  const [merchants, setMerchants] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMerchant, setSelectedMerchant] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Hero banner animations - start immediately but don't block display
  const heroAnim = useRef(new Animated.Value(1)).current; // Start at 1 (visible)
  const heroScale = useRef(new Animated.Value(1)).current; // Start at 1 (normal size)

  const loadUserData = async () => {
    try {
      const currentUser = await ConnectionApi.getCurrentUser();
      if (currentUser) {
        setOfficerName(currentUser.first_name + ' ' + currentUser.last_name);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const loadMerchants = async () => {
    try {
      const result = await ConnectionApi.getMyApplications();
      if (result.success && result.data?.applications) {
        setMerchants(result.data.applications);
      } else {
        setMerchants([]);
      }
    } catch (error) {
      console.error('Error loading merchants:', error);
      setMerchants([]);
    }
  };

  const loadData = useCallback(async () => {
    try {
      await Promise.all([loadUserData(), loadMerchants()]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
      // Gentle fade-in animation for stats numbers (optional, doesn't block UI)
      Animated.parallel([
        Animated.timing(heroAnim, { toValue: 1, duration: 500, easing: Easing.out(Easing.exp), useNativeDriver: true }),
        Animated.spring(heroScale, { toValue: 1, damping: 14, stiffness: 100, useNativeDriver: true }),
      ]).start();
    }
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadMerchants();
    setRefreshing(false);
  }, []);

  const handleViewApplicationDetails = (merchant) => {
    AsyncStorage.setItem('selectedApplicationId', merchant.application_id);
    router.push('/MerchantList');
  };

  const handleSeeAll = () => {
    router.push('/MerchantList');
  };

  const filtered = merchants.filter(m => {
    const businessName = m.merchant_display_name_en || '';
    const ownerName = m.applicant_name || '';
    const appId = m.application_id || '';
    const searchLower = searchQuery.toLowerCase();
    return businessName.toLowerCase().includes(searchLower) ||
           ownerName.toLowerCase().includes(searchLower) ||
           appId.toLowerCase().includes(searchLower);
  });

  const recentApplications = [...merchants]
    .sort((a, b) => new Date(b.submitted_date) - new Date(a.submitted_date))
    .slice(0, 5);

  const C = isDarkMode
    ? { bg: "#0a0000", heroGrad: ["#1a0000", "#3d0000", "#600000"], sectionTitle: "#ffffff", seeAll: "#ff6b6b", statusBar: "light-content" }
    : { bg: "#f5f0f0", heroGrad: ["#c0001a", "#8b0000", "#5a0000"], sectionTitle: "#1a0000", seeAll: "#c0001a", statusBar: "light-content" };

  const now = new Date();
  const h = now.getHours();
  const greet = h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
  const greetIcon = h < 12 ? "sunny-outline" : h < 17 ? "partly-sunny-outline" : "moon-outline";

  const approved = merchants.filter(m => m.status === "approved").length;
  const pending = merchants.filter(m => m.status === "pending").length;
  const rejected = merchants.filter(m => m.status === "rejected").length;
  const returned = merchants.filter(m => m.status === "returned").length;

  return (
    <View style={[styles.root, { backgroundColor: C.bg }]}>
      <StatusBar barStyle={C.statusBar} backgroundColor={C.bg} translucent={false} />
      <Navbar title="Dashboard" showBack={false} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#c0001a" colors={["#c0001a"]} />}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* TOP BANNER - Always visible instantly (no opacity animation that hides it) */}
        <LinearGradient colors={C.heroGrad} style={styles.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <View style={styles.greetRow}>
            <Ionicons name={greetIcon} size={16} color="rgba(255,255,255,0.65)" />
            <Text style={styles.greetText}>{greet}</Text>
          </View>
          <Text style={styles.officerName} numberOfLines={1}>{officerName}</Text>
          <Text style={styles.heroSub}>{merchants.length} applications this month</Text>
          <View style={styles.statsRow}>
            <StatBox number={merchants.length} label="Total"    icon="layers-outline"           color="#fff" delay={0}   isDarkMode />
            <StatBox number={pending}           label="Pending"  icon="time-outline"             color="#fff" delay={80}  isDarkMode />
            <StatBox number={approved}          label="Approved" icon="checkmark-circle-outline" color="#fff" delay={160} isDarkMode />
            <StatBox number={rejected}          label="Rejected" icon="close-circle-outline"     color="#fff" delay={240} isDarkMode />
            <StatBox number={returned}          label="Returned" icon="return-down-back"         color="#fff" delay={320} isDarkMode />
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <View style={styles.reportRow}>
            <Pressable
              onPress={() => {}}
              style={({ pressed }) => [styles.reportBtn, { opacity: pressed ? 0.82 : 1 }]}
            >
              <LinearGradient colors={["#c0001a", "#8b0000"]} style={styles.reportBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Ionicons name="bar-chart-outline" size={14} color="#fff" />
                <Text style={styles.reportBtnText}>Generate Report</Text>
              </LinearGradient>
            </Pressable>
          </View>

          {/* Search Bar - Always visible */}
          <View style={[styles.searchBar, {
            backgroundColor: isDarkMode ? "rgba(255,255,255,0.06)" : "#fff",
            borderColor: isDarkMode ? "rgba(255,100,100,0.14)" : "rgba(0,0,0,0.09)",
          }]}>
            <Ionicons name="search-outline" size={18} color={isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.30)"} />
            <TextInput
              style={[styles.searchInput, { color: isDarkMode ? "#fff" : "#1a0000" }]}
              placeholder="Search by name, owner or ID…"
              placeholderTextColor={isDarkMode ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.28)"}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.28)"} />
              </Pressable>
            )}
          </View>

          {/* Recent Applications Section */}
          <View style={styles.recentSectionHeader}>
            <View style={styles.recentSectionTitleRow}>
              <View style={[styles.recentSectionDot, { backgroundColor: C.seeAll }]} />
              <Text style={[styles.recentSectionTitle, { color: C.sectionTitle }]}>
                {searchQuery ? `Search Results (${filtered.length})` : "Recent Applications"}
              </Text>
            </View>
            <Pressable onPress={handleSeeAll} hitSlop={10}>
              <View style={styles.recentSeeAllBtn}>
                <Text style={[styles.recentSeeAllText, { color: C.seeAll }]}>See All</Text>
                <Ionicons name="arrow-forward" size={12} color={C.seeAll} />
              </View>
            </Pressable>
          </View>

          {/* Content - Show spinner only in recent applications area */}
          {isLoading ? (
            <RecentApplicationsLoading isDarkMode={isDarkMode} />
          ) : recentApplications.length === 0 && searchQuery.length === 0 ? (
            <View style={[styles.emptyWrap, { borderColor: isDarkMode ? "rgba(255,100,100,0.12)" : "rgba(0,0,0,0.08)" }]}>
              <Ionicons name="document-text-outline" size={36} color={isDarkMode ? "rgba(255,255,255,0.20)" : "rgba(0,0,0,0.18)"} />
              <Text style={[styles.emptyText, { color: isDarkMode ? "rgba(255,255,255,0.30)" : "rgba(0,0,0,0.30)" }]}>
                No applications yet
              </Text>
              <Pressable onPress={() => router.push('/AddMerchant')} style={styles.emptyButton}>
                <Text style={[styles.emptyButtonText, { color: "#c0001a" }]}>Create New Application</Text>
              </Pressable>
            </View>
          ) : searchQuery.length > 0 ? (
            filtered.map((m, i) => (
              <CompactRecentCard
                key={m.application_id}
                merchant={m}
                index={i}
                isDarkMode={isDarkMode}
                onViewDetails={handleViewApplicationDetails}
              />
            ))
          ) : (
            recentApplications.map((m, i) => (
              <CompactRecentCard
                key={m.application_id}
                merchant={m}
                index={i}
                isDarkMode={isDarkMode}
                onViewDetails={handleViewApplicationDetails}
              />
            ))
          )}
        </View>
      </ScrollView>

      <BottomNavbar />

      <MerchantDetailModal
        merchant={selectedMerchant}
        visible={showDetail}
        onClose={() => setShowDetail(false)}
        isDarkMode={isDarkMode}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1 },

  // TOP BANNER STYLES
  hero: {
    paddingTop: 10, paddingBottom: 20, paddingHorizontal: 20,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32, overflow: "hidden",
    shadowColor: "#7a0000", shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.30, shadowRadius: 16, elevation: 10,
  },
  greetRow:    { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  greetText:   { fontSize: 13, color: "rgba(255,255,255,0.65)", fontWeight: "500", letterSpacing: 0.3 },
  officerName: { fontSize: 26, fontWeight: "900", color: "#fff", letterSpacing: 0.2, marginBottom: 4 },
  heroSub:     { fontSize: 12, color: "rgba(255,255,255,0.50)", fontWeight: "500", letterSpacing: 0.2, marginBottom: 10 },
  statsRow:    { flexDirection: "row", gap: 6 },
  statBox:     { flex: 1, borderRadius: 14, borderWidth: 1, padding:4, alignItems: "center", gap: 2 },
  statIconWrap:{ width: 32, height: 32, borderRadius: 10, justifyContent: "center", alignItems: "center", marginBottom: 2 },
  statNumber:  { fontSize: 18, fontWeight: "800", lineHeight: 22 },
  statLabel:   { fontSize: 8, fontWeight: "600", letterSpacing: 0.3, textTransform: "uppercase" },

  body: { paddingHorizontal: 16, paddingTop: 10 },

  reportRow: { alignItems: "center", marginBottom: 10 },
  reportBtn:     { borderRadius: 20, overflow: "hidden" },
  reportBtnGrad: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 14, paddingVertical: 6 },
  reportBtnText: { color: "#fff", fontSize: 10, fontWeight: "700", letterSpacing: 0.2 },

  searchBar: {
    flexDirection: "row", alignItems: "center", gap: 10,
    borderWidth: 1, borderRadius: 16,
    paddingHorizontal: 14, height: 40,
    marginBottom: 10,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
  },
  searchInput: { flex: 1, fontSize: 14, fontWeight: "500", paddingVertical: 0 },

  recentSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    marginTop: 4,
  },
  recentSectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  recentSectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  recentSectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  recentSeeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  recentSeeAllText: {
    fontSize: 13,
    fontWeight: "600",
  },

  // Recent Applications Loading Spinner
  recentLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
    paddingVertical: 40,
  },
  recentLoadingSpinner: {
    width: 60,
    height: 60,
  },
  recentLoadingText: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
  },

  compactCard: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 10,
  },
  compactStatusDot: {
    width: 4,
  },
  compactCardContent: {
    flex: 1,
    padding: 12,
  },
  compactHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  compactAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  compactAvatarText: {
    fontSize: 13,
    fontWeight: "700",
  },
  compactInfo: {
    flex: 1,
  },
  compactBusinessName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  compactAppId: {
    fontSize: 10,
    fontWeight: "500",
  },
  compactStatusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  compactStatusText: {
    fontSize: 10,
    fontWeight: "600",
  },
  compactAddressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginBottom: 8,
  },
  compactAddressText: {
    fontSize: 11,
    fontWeight: "500",
    flex: 1,
    lineHeight: 16,
  },
  compactFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  compactTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  compactTimeText: {
    fontSize: 10,
    fontWeight: "500",
  },
  compactDivider: {
    marginHorizontal: 4,
  },
  compactDividerText: {
    fontSize: 10,
    fontWeight: "400",
  },
  compactDateTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  compactDateTimeText: {
    fontSize: 10,
    fontWeight: "500",
  },
  compactSpacer: {
    flex: 1,
  },
  compactCallBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  compactCallBtnPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
  compactCallText: {
    fontSize: 10,
    fontWeight: "500",
    maxWidth: 100,
  },
  compactArrow: {
    width: 26,
    height: 26,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyWrap: { borderWidth: 1, borderStyle: "dashed", borderRadius: 16, padding: 36, alignItems: "center", gap: 10 },
  emptyText:  { fontSize: 13, fontWeight: "500" },
  emptyButton: { marginTop: 8 },
  emptyButtonText: { fontSize: 13, fontWeight: "600" },
});