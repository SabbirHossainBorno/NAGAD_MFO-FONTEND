// components/AddMerchant/ApplicationDetailsModal.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Modal, 
  Animated, Dimensions, Image, PanResponder, Linking, 
  Alert, ActivityIndicator, isDarkMode
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get("window");
const SHEET_HEIGHT = height * 0.92;
const CLOSE_THRESHOLD = 80;
const IMAGE_BASE_URL = "http://167.88.38.114:5002";

// ─── Status map ──────────────────────────────────────────────────────────────
const STATUS_MAP = {
  approved: { color: "#00b894", bg: "rgba(0,184,148,0.13)", darkBg: "rgba(0,184,148,0.20)", label: "Approved", icon: "checkmark-circle", gradient: ["#00b894","#009e82"] },
  pending:  { color: "#f59e0b", bg: "rgba(245,158,11,0.13)", darkBg: "rgba(245,158,11,0.20)", label: "Pending",  icon: "time", gradient: ["#f59e0b","#d97706"] },
  rejected: { color: "#ef4444", bg: "rgba(239,68,68,0.13)",  darkBg: "rgba(239,68,68,0.20)",  label: "Rejected", icon: "close-circle", gradient: ["#ef4444","#dc2626"] },
  returned: { color: "#8B5CF6", bg: "rgba(139,92,246,0.13)", darkBg: "rgba(139,92,246,0.20)", label: "Returned", icon: "return-down-back", gradient: ["#8B5CF6","#7C3AED"] },
};

// ─── Format date ──────────────────────────────────────────────────────────────
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
};

const formatDateShort = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', month: 'short', day: 'numeric'
  });
};

// ─── Detail Row Component ────────────────────────────────────────────────────
function DetailRow({ icon, label, value, iconColor, valueColor, isDarkMode }) {
  if (!value && value !== 0) return null;
  const ic = iconColor || (isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.30)");
  const vc = valueColor || (isDarkMode ? "#f0f0f0" : "#111");
  return (
    <View style={styles.detailRow}>
      <View style={[styles.detailIconBg, { backgroundColor: (iconColor || "#888") + "18" }]}>
        <Ionicons name={icon} size={14} color={ic} />
      </View>
      <View style={styles.detailContent}>
        <Text style={[styles.detailLabel, { color: isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.36)" }]}>{label}</Text>
        <Text style={[styles.detailValue, { color: vc }]} numberOfLines={3}>{value}</Text>
      </View>
    </View>
  );
}

// ─── Section Header ──────────────────────────────────────────────────────────
function SectionHeader({ title, accent, isDarkMode, children }) {
  return (
    <View style={styles.sectionWrap}>
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionBar, { backgroundColor: accent }]} />
        <Text style={[styles.sectionTitle, { color: isDarkMode ? "rgba(255,255,255,0.40)" : "rgba(0,0,0,0.36)" }]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

// ─── Info Chip ───────────────────────────────────────────────────────────────
function InfoChip({ label, value, color, isDarkMode }) {
  if (!value) return null;
  return (
    <View style={[styles.infoChip, { backgroundColor: color + "15", borderColor: color + "30" }]}>
      <Text style={[styles.infoChipLabel, { color: isDarkMode ? "rgba(255,255,255,0.50)" : "rgba(0,0,0,0.50)" }]}>{label}</Text>
      <Text style={[styles.infoChipValue, { color: color }]}>{value}</Text>
    </View>
  );
}

// ─── Full-screen image viewer ────────────────────────────────────────────────
function FullImageModal({ visible, imageUrl, title, onClose }) {
  if (!imageUrl) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.fimRoot}>
        <BlurView intensity={96} tint="dark" style={StyleSheet.absoluteFillObject} />
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />
        <View style={styles.fimContainer}>
          {title && <Text style={styles.fimTitle}>{title}</Text>}
          <Image source={{ uri: imageUrl }} style={styles.fimImage} resizeMode="contain" />
        </View>
        <Pressable onPress={onClose} style={styles.fimCloseBtn}>
          <Ionicons name="close" size={22} color="#fff" />
        </Pressable>
      </View>
    </Modal>
  );
}

// ─── Document viewer ─────────────────────────────────────────────────────────
function DocViewerModal({ doc, visible, onClose, isDarkMode, statusColor }) {
  const [loading, setLoading] = useState(false);
  if (!doc) return null;
  const isImage = (doc.doc_mime_type || doc.mimeType || "").startsWith("image/");
  const docUrl = doc.doc_url || doc.url || "";
  const fullUrl = `${IMAGE_BASE_URL}${docUrl}`;
  const openDoc = async () => {
    setLoading(true);
    try {
      const ok = await Linking.canOpenURL(fullUrl);
      if (ok) await Linking.openURL(fullUrl);
      else Alert.alert("Error", "No app available to open this document");
    } catch { Alert.alert("Error", "Unable to open document"); }
    finally { setLoading(false); }
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.dvOverlay}>
        <BlurView intensity={92} tint="dark" style={StyleSheet.absoluteFillObject} />
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />
        <View style={styles.dvBox}>
          <View style={[styles.dvHeader, { backgroundColor: isDarkMode ? "#1a0000" : "#fff" }]}>
            <View style={[styles.dvIcon, { backgroundColor: statusColor + "18" }]}>
              <Ionicons name={isImage ? "image-outline" : "document-text-outline"} size={18} color={statusColor} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.dvName, { color: isDarkMode ? "#fff" : "#111" }]} numberOfLines={1}>{doc.doc_name || doc.name}</Text>
              <Text style={[styles.dvType, { color: statusColor }]}>{doc.doc_type || doc.type}</Text>
            </View>
            <Pressable onPress={onClose} style={[styles.dvCloseBtn, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.06)" }]}>
              <Ionicons name="close" size={18} color={isDarkMode ? "#fff" : "#111"} />
            </Pressable>
          </View>
          <View style={[styles.dvPreview, { backgroundColor: isDarkMode ? "#0d0d0d" : "#f8f8f8" }]}>
            {loading ? (
              <ActivityIndicator size="large" color={statusColor} />
            ) : isImage ? (
              <Image source={{ uri: fullUrl }} style={styles.dvPreviewImg} resizeMode="contain" />
            ) : (
              <Pressable onPress={openDoc} style={styles.dvPdfWrap}>
                <View style={[styles.dvPdfIcon, { backgroundColor: statusColor + "18" }]}>
                  <Ionicons name="document-text" size={52} color={statusColor} />
                </View>
                <Text style={[styles.dvPdfName, { color: isDarkMode ? "#fff" : "#111" }]}>{doc.doc_name || doc.name}</Text>
                <View style={[styles.dvOpenBtn, { backgroundColor: statusColor }]}>
                  <Ionicons name="open-outline" size={15} color="#fff" />
                  <Text style={styles.dvOpenBtnTxt}>Open Document</Text>
                </View>
              </Pressable>
            )}
          </View>
          <Pressable onPress={onClose}>
            <LinearGradient colors={[statusColor, statusColor + "CC"]} style={styles.dvFooterBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Ionicons name="close" size={15} color="#fff" />
              <Text style={styles.dvFooterTxt}>Close</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ─── History Timeline Component ──────────────────────────────────────────────
function ApplicationHistory({ merchant, isDarkMode }) {
  const [expanded, setExpanded] = useState(true);
  
  // Generate history entries based on application status and dates
  const generateHistory = () => {
    const history = [];
    const createdDate = merchant.created_at || merchant.submitted_date;
    
    // Submitted
    if (createdDate) {
      history.push({
        id: 'submitted',
        status: 'submitted',
        label: 'Application Submitted',
        description: 'Application was submitted for review',
        date: createdDate,
        icon: 'cloud-upload-outline',
        color: '#6B7280'
      });
    }
    
    // Status changes based on current status
    if (merchant.status === 'pending') {
      history.push({
        id: 'pending',
        status: 'pending',
        label: 'Under Review',
        description: 'Application is being reviewed by the team',
        date: merchant.submitted_date || merchant.created_at,
        icon: 'time-outline',
        color: '#f59e0b'
      });
    }
    
    if (merchant.status === 'approved') {
      history.push({
        id: 'pending',
        status: 'pending',
        label: 'Under Review',
        description: 'Application was reviewed and approved',
        date: merchant.submitted_date || merchant.created_at,
        icon: 'time-outline',
        color: '#f59e0b'
      });
      history.push({
        id: 'approved',
        status: 'approved',
        label: 'Application Approved',
        description: 'Application has been approved successfully',
        date: merchant.approved_date || merchant.updated_at,
        icon: 'checkmark-circle-outline',
        color: '#00b894'
      });
    }
    
    if (merchant.status === 'rejected') {
      history.push({
        id: 'pending',
        status: 'pending',
        label: 'Under Review',
        description: 'Application was reviewed',
        date: merchant.submitted_date || merchant.created_at,
        icon: 'time-outline',
        color: '#f59e0b'
      });
      history.push({
        id: 'rejected',
        status: 'rejected',
        label: 'Application Rejected',
        description: merchant.reject_reason || 'Application was rejected',
        date: merchant.updated_at,
        icon: 'close-circle-outline',
        color: '#ef4444'
      });
      if (merchant.reject_details) {
        history.push({
          id: 'rejected_details',
          status: 'rejected',
          label: 'Rejection Details',
          description: merchant.reject_details,
          date: merchant.updated_at,
          icon: 'information-circle-outline',
          color: '#ef4444'
        });
      }
    }
    
    if (merchant.status === 'returned') {
      history.push({
        id: 'pending',
        status: 'pending',
        label: 'Under Review',
        description: 'Application was reviewed',
        date: merchant.submitted_date || merchant.created_at,
        icon: 'time-outline',
        color: '#f59e0b'
      });
      history.push({
        id: 'returned',
        status: 'returned',
        label: 'Application Returned',
        description: merchant.return_reason || 'Application requires corrections',
        date: merchant.updated_at,
        icon: 'return-down-back-outline',
        color: '#8B5CF6'
      });
    }
    
    // Add resubmission if applicable (based on updated_at after return)
    // This would need additional data from API about resubmissions
    
    return history;
  };
  
  const historyData = generateHistory();
  
  if (historyData.length === 0) return null;
  
  return (
    <View style={styles.historyContainer}>
      <Pressable 
        onPress={() => setExpanded(!expanded)} 
        style={({ pressed }) => [
          styles.historyHeader,
          { backgroundColor: isDarkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" },
          pressed && styles.historyHeaderPressed
        ]}
      >
        <View style={styles.historyHeaderLeft}>
          <Ionicons name="time-outline" size={20} color={isDarkMode ? "#fff" : "#111"} />
          <Text style={[styles.historyHeaderTitle, { color: isDarkMode ? "#fff" : "#111" }]}>
            Application History
          </Text>
          <View style={[styles.historyBadge, { backgroundColor: "#8B5CF6" + "15" }]}>
            <Text style={[styles.historyBadgeText, { color: "#8B5CF6" }]}>{historyData.length}</Text>
          </View>
        </View>
        <Ionicons 
          name={expanded ? "chevron-up-outline" : "chevron-down-outline"} 
          size={20} 
          color={isDarkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)"} 
        />
      </Pressable>
      
      {expanded && (
        <View style={styles.historyTimeline}>
          {historyData.map((item, index) => (
            <View key={item.id + index} style={styles.timelineItem}>
              <View style={styles.timelineLeft}>
                <View style={[styles.timelineDot, { backgroundColor: item.color }]}>
                  <Ionicons name={item.icon} size={12} color="#fff" />
                </View>
                {index < historyData.length - 1 && (
                  <View style={[styles.timelineLine, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.08)" }]} />
                )}
              </View>
              <View style={styles.timelineContent}>
                <View style={styles.timelineHeader}>
                  <Text style={[styles.timelineLabel, { color: isDarkMode ? "#fff" : "#111" }]}>
                    {item.label}
                  </Text>
                  <Text style={[styles.timelineDate, { color: isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)" }]}>
                    {formatDate(item.date)}
                  </Text>
                </View>
                <Text style={[styles.timelineDescription, { color: isDarkMode ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.55)" }]}>
                  {item.description}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// ─── Address Display ──────────────────────────────────────────────────────────
function AddressDisplay({ address, label, icon, isDarkMode }) {
  if (!address) return null;
  const parts = [];
  if (address.address) parts.push(address.address);
  if (address.thana) parts.push(address.thana);
  if (address.district) parts.push(address.district);
  if (address.division) parts.push(address.division);
  if (address.post_code) parts.push(address.post_code);
  
  const fullAddress = parts.length > 0 ? parts.join(', ') + ', Bangladesh' : 'N/A';
  
  return (
    <DetailRow 
      icon={icon || "location-outline"} 
      label={label || "Address"} 
      value={fullAddress} 
      iconColor="#6B7280" 
      isDarkMode={isDarkMode} 
    />
  );
}

// ─── Main Modal Component ────────────────────────────────────────────────────
export default function ApplicationDetailsModal({ 
  merchant, 
  visible, 
  onClose, 
  isDarkMode, 
  theme 
}) {
  const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef(null);
  const scrollAtTop = useRef(true);
  const [docViewer, setDocViewer] = useState(null);
  const [fullImgVisible, setFullImgVisible] = useState(false);
  const [fullImgUrl, setFullImgUrl] = useState(null);
  const [fullImgTitle, setFullImgTitle] = useState(null);
  const [activeTab, setActiveTab] = useState('details'); // 'details' or 'history'

  const textColor = theme?.text || (isDarkMode ? "#fff" : "#111");
  const textSecondaryColor = theme?.textSecondary || (isDarkMode ? "rgba(255,255,255,0.50)" : "rgba(0,0,0,0.50)");

  const s = merchant ? (STATUS_MAP[merchant.status] ?? STATUS_MAP.pending) : STATUS_MAP.pending;
  const sc = s.color;
  const GREEN = "#00b894";

  useEffect(() => {
    if (visible) {
      dragY.setValue(0);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 240, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, damping: 26, stiffness: 220, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: SHEET_HEIGHT, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const panResponder = useRef(PanResponder.create({
  onMoveShouldSetPanResponder: (_, gestureState) => {
    // Only respond to vertical swipes
    return gestureState.dy > 8 && gestureState.dy > Math.abs(gestureState.dx);
  },
  onPanResponderGrant: () => {
    // Lock the gesture
  },
  onPanResponderMove: (_, gestureState) => {
    // Only allow downward movement
    if (gestureState.dy > 0) {
      dragY.setValue(gestureState.dy);
    }
  },
  onPanResponderRelease: (_, gestureState) => {
    if (gestureState.dy > CLOSE_THRESHOLD) {
      // Close the modal
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: SHEET_HEIGHT,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onClose();
        dragY.setValue(0);
      });
    } else {
      // Snap back
      Animated.spring(dragY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 26,
        stiffness: 220,
      }).start();
    }
  },
})).current;

  if (!merchant) return null;

  const sheetBg = isDarkMode ? "#0f0000" : "#fff";
  const divColor = isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";
  const score = parseFloat(merchant.face_match_score || 0);
  const scoreColor = score >= 90 ? "#00b894" : score >= 75 ? "#f59e0b" : "#ef4444";
  const scoreLabel = score >= 90 ? "Excellent match" : score >= 75 ? "Good match" : "Low confidence";

  const bizName = merchant.merchant_display_name_en || "Unnamed";
  const ownerName = merchant.applicant_name || "";
  const appId = merchant.application_id || "";
  const orgType = merchant.organization_type || "";
  const profileUrl = merchant.profile_photo_url ? `${IMAGE_BASE_URL}${merchant.profile_photo_url}` : null;
  const nidFrontUrl = merchant.nid_front_url ? `${IMAGE_BASE_URL}${merchant.nid_front_url}` : null;
  const nidBackUrl = merchant.nid_back_url ? `${IMAGE_BASE_URL}${merchant.nid_back_url}` : null;
  const createdDate = merchant.submitted_date || merchant.created_at;

  const openImg = (url, title) => { setFullImgUrl(url); setFullImgTitle(title); setFullImgVisible(true); };

  return (
    <>
      <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
        <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
          <BlurView intensity={isDarkMode ? 60 : 90} tint={isDarkMode ? "light" : "dark"} style={StyleSheet.absoluteFillObject} />
          <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />

          <Animated.View style={[styles.sheet, { backgroundColor: sheetBg, transform: [{ translateY: Animated.add(slideAnim, dragY) }] }]}>

            {/* Header - Drag to close */}
<LinearGradient colors={s.gradient} style={styles.headerGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
  <View style={styles.blob1} /><View style={styles.blob2} />

  {/* Handle with PanResponder - THIS IS THE KEY FIX */}
  <View 
    {...panResponder.panHandlers} 
    style={styles.handleWrap}
  >
    <View style={[styles.handle, { backgroundColor: "rgba(255,255,255,0.30)" }]} />
  </View>

  <View style={styles.hRow}>
    <View style={styles.hLeft}>
      <View style={[styles.hAvatar, { backgroundColor: "rgba(255,255,255,0.22)" }]}>
        <Text style={styles.hAvatarTxt}>{bizName.slice(0, 2).toUpperCase()}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.hBiz} numberOfLines={1}>{bizName}</Text>
        <Text style={styles.hId}>{appId}{orgType ? ` · ${orgType}` : ""}</Text>
        <View style={styles.createdDateRow}>
          <Ionicons name="calendar-outline" size={10} color="rgba(255,255,255,0.55)" />
          <Text style={styles.createdDateText}>Created: {formatDate(createdDate)}</Text>
        </View>
      </View>
    </View>
    <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
      <Ionicons name="close" size={18} color="rgba(255,255,255,0.92)" />
    </Pressable>
  </View>

  <View style={styles.hFooter}>
    <View style={[styles.statusPill, { backgroundColor: "rgba(255,255,255,0.22)" }]}>
      <Ionicons name={s.icon} size={12} color="#fff" />
      <Text style={styles.statusPillTxt}>{s.label}</Text>
    </View>
    <View style={styles.dateRow}>
      <Ionicons name="time-outline" size={11} color="rgba(255,255,255,0.68)" />
      <Text style={styles.dateTxt}>
        {merchant.submitted_date ? formatDateShort(merchant.submitted_date) : "N/A"}
      </Text>
    </View>
  </View>
</LinearGradient>

            {/* Status Banners */}
            {merchant.status === "rejected" && (
              <View style={[styles.banner, { backgroundColor: "rgba(239,68,68,0.09)", borderColor: "rgba(239,68,68,0.24)" }]}>
                <Ionicons name="alert-circle" size={16} color="#ef4444" style={{ marginTop: 1 }} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.bannerTitle, { color: "#ef4444" }]}>{merchant.reject_reason || "Rejected"}</Text>
                  <Text style={[styles.bannerBody, { color: "#ef4444" }]}>{merchant.reject_details || "No details provided."}</Text>
                </View>
              </View>
            )}
            {merchant.status === "approved" && (
              <View style={[styles.banner, styles.bannerRow, { backgroundColor: "rgba(0,184,148,0.09)", borderColor: "rgba(0,184,148,0.24)" }]}>
                <Ionicons name="checkmark-circle" size={16} color="#00b894" />
                <Text style={[styles.bannerTitle, { color: "#00b894" }]}>Application approved</Text>
              </View>
            )}
            {merchant.status === "returned" && (
              <View style={[styles.banner, { backgroundColor: "rgba(139,92,246,0.09)", borderColor: "rgba(139,92,246,0.24)" }]}>
                <Ionicons name="return-down-back" size={16} color="#8B5CF6" style={{ marginTop: 1 }} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.bannerTitle, { color: "#8B5CF6" }]}>Returned for Correction</Text>
                  <Text style={[styles.bannerBody, { color: "#8B5CF6" }]}>{merchant.return_reason || "Please review and resubmit."}</Text>
                </View>
              </View>
            )}

            {/* Tab Selector */}
            <View style={styles.tabSelector}>
              <Pressable 
                onPress={() => setActiveTab('details')} 
                style={({ pressed }) => [
                  styles.tabButton,
                  activeTab === 'details' && [styles.tabButtonActive, { borderBottomColor: sc }],
                  pressed && styles.tabButtonPressed
                ]}
              >
                <Ionicons 
                  name="information-circle-outline" 
                  size={18} 
                  color={activeTab === 'details' ? sc : (isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)")} 
                />
                <Text style={[
                  styles.tabButtonText, 
                  { color: activeTab === 'details' ? sc : (isDarkMode ? "rgba(255,255,255,0.50)" : "rgba(0,0,0,0.50)") }
                ]}>
                  Details
                </Text>
              </Pressable>
              <Pressable 
                onPress={() => setActiveTab('history')} 
                style={({ pressed }) => [
                  styles.tabButton,
                  activeTab === 'history' && [styles.tabButtonActive, { borderBottomColor: sc }],
                  pressed && styles.tabButtonPressed
                ]}
              >
                <Ionicons 
                  name="time-outline" 
                  size={18} 
                  color={activeTab === 'history' ? sc : (isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)")} 
                />
                <Text style={[
                  styles.tabButtonText, 
                  { color: activeTab === 'history' ? sc : (isDarkMode ? "rgba(255,255,255,0.50)" : "rgba(0,0,0,0.50)") }
                ]}>
                  History
                </Text>
              </Pressable>
            </View>

            <ScrollView
              ref={scrollRef}
  style={styles.body}
  contentContainerStyle={{ paddingBottom: 36 }}
  showsVerticalScrollIndicator={false}
  bounces
  nestedScrollEnabled
  scrollEventThrottle={16}
  onScroll={(e) => {
    // Check if scroll is at the very top
    const offsetY = e.nativeEvent.contentOffset.y;
    scrollAtTop.current = offsetY <= 2;
  }}
  onScrollBeginDrag={(e) => {
    // When user starts dragging, check if at top
    const offsetY = e.nativeEvent.contentOffset.y;
    scrollAtTop.current = offsetY <= 2;
  }}
>
              {activeTab === 'history' ? (
                <ApplicationHistory merchant={merchant} isDarkMode={isDarkMode} />
              ) : (
                <>
                  {/* Profile Section */}
                  <View style={styles.profileContainer}>
                    <Pressable onPress={() => profileUrl && openImg(profileUrl, "Profile Photo")} style={styles.profilePhotoWrapper}>
                      {profileUrl ? (
                        <View style={styles.profilePhotoContainer}>
                          <Image source={{ uri: profileUrl }} style={styles.profilePhoto} resizeMode="cover" />
                          <View style={[styles.verifiedBadge, { backgroundColor: GREEN }]}>
                            <Ionicons name="checkmark" size={12} color="#fff" />
                          </View>
                        </View>
                      ) : (
                        <View style={[styles.profilePhotoPlaceholder, { backgroundColor: sc + "20", borderColor: sc + "40" }]}>
                          <Ionicons name="person-outline" size={50} color={sc + "80"} />
                        </View>
                      )}
                    </Pressable>

                    <Text style={[styles.businessName, { color: textColor }]}>{ownerName}</Text>

                    <View style={styles.statsRow}>
                      <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: scoreColor }]}>{score}%</Text>
                        <Text style={[styles.statLabel, { color: textSecondaryColor }]}>Match Score</Text>
                      </View>
                      <View style={[styles.statDivider, { backgroundColor: divColor }]} />
                      <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: sc }]}>{merchant.documents?.length || 0}</Text>
                        <Text style={[styles.statLabel, { color: textSecondaryColor }]}>Documents</Text>
                      </View>
                      <View style={[styles.statDivider, { backgroundColor: divColor }]} />
                      <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: sc }]}>{merchant.bank_accounts?.length || 0}</Text>
                        <Text style={[styles.statLabel, { color: textSecondaryColor }]}>Bank Accounts</Text>
                      </View>
                    </View>

                    <View style={styles.scoreBarContainer}>
                      <View style={[styles.scoreBarBg, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.08)" }]}>
                        <View style={[styles.scoreBarFill, { width: `${Math.min(score, 100)}%`, backgroundColor: scoreColor }]} />
                      </View>
                      <Text style={[styles.scoreBarLabel, { color: scoreColor }]}>{scoreLabel}</Text>
                    </View>
                  </View>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Pre-validation Section - Modern Design */}
<SectionHeader title="Pre-validation" accent={GREEN} isDarkMode={isDarkMode}>
  <View style={styles.preValidationModernContainer}>
    {/* Profile Card with Verification Status */}
    <View style={[styles.preValidationCard, { 
      backgroundColor: isDarkMode ? 'rgba(255,255,255,0.03)' : '#fff',
      borderColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'
    }]}>
      <LinearGradient 
        colors={[GREEN + '08', 'transparent']} 
        style={styles.preValidationCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      {/* Header with verification badge */}
      <View style={styles.preValidationHeader}>
        <View style={styles.preValidationHeaderLeft}>
          <View style={[styles.verificationBadgeContainer, { backgroundColor: GREEN + '15' }]}>
            <Ionicons name="shield-checkmark" size={16} color={GREEN} />
          </View>
          <View>
            <Text style={[styles.preValidationTitle, { color: isDarkMode ? '#fff' : '#111' }]}>
              Verification Status
            </Text>
            <Text style={[styles.preValidationSubtitle, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }]}>
              All checks completed successfully
            </Text>
          </View>
        </View>
        <View style={[styles.verifiedBadgeModern, { backgroundColor: GREEN + '15' }]}>
          <Ionicons name="checkmark-circle" size={12} color={GREEN} />
          <Text style={[styles.verifiedBadgeText, { color: GREEN }]}>Verified</Text>
        </View>
      </View>

      {/* Divider */}
      <View style={[styles.preValidationDivider, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }]} />

      {/* Info Grid - 2 columns */}
      <View style={styles.preValidationGrid}>
        {/* Wallet */}
        <View style={[styles.preValidationItem, { 
          backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
          borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'
        }]}>
          <View style={[styles.preValidationIconContainer, { backgroundColor: GREEN + '12' }]}>
            <Ionicons name="phone-portrait-outline" size={14} color={GREEN} />
          </View>
          <View style={styles.preValidationItemContent}>
            <Text style={[styles.preValidationItemLabel, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }]}>
              Wallet
            </Text>
            <Text style={[styles.preValidationItemValue, { color: isDarkMode ? '#fff' : '#111' }]}>
              {merchant.wallet_number || 'N/A'}
            </Text>
          </View>
        </View>

        {/* MNO */}
        <View style={[styles.preValidationItem, { 
          backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
          borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'
        }]}>
          <View style={[styles.preValidationIconContainer, { backgroundColor: GREEN + '12' }]}>
            <Ionicons name="cellular-outline" size={14} color={GREEN} />
          </View>
          <View style={styles.preValidationItemContent}>
            <Text style={[styles.preValidationItemLabel, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }]}>
              MNO
            </Text>
            <Text style={[styles.preValidationItemValue, { color: isDarkMode ? '#fff' : '#111' }]}>
              {merchant.mno || 'N/A'}
            </Text>
          </View>
        </View>

        {/* Date of Birth */}
        <View style={[styles.preValidationItem, { 
          backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
          borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'
        }]}>
          <View style={[styles.preValidationIconContainer, { backgroundColor: GREEN + '12' }]}>
            <Ionicons name="calendar-outline" size={14} color={GREEN} />
          </View>
          <View style={styles.preValidationItemContent}>
            <Text style={[styles.preValidationItemLabel, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }]}>
              Date of Birth
            </Text>
            <Text style={[styles.preValidationItemValue, { color: isDarkMode ? '#fff' : '#111' }]}>
              {merchant.date_of_birth ? formatDateShort(merchant.date_of_birth) : 'N/A'}
            </Text>
          </View>
        </View>

        {/* NID Number */}
        <View style={[styles.preValidationItem, { 
          backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
          borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'
        }]}>
          <View style={[styles.preValidationIconContainer, { backgroundColor: GREEN + '12' }]}>
            <Ionicons name="card-outline" size={14} color={GREEN} />
          </View>
          <View style={styles.preValidationItemContent}>
            <Text style={[styles.preValidationItemLabel, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }]}>
              NID Number
            </Text>
            <Text style={[styles.preValidationItemValue, { color: isDarkMode ? '#fff' : '#111' }]}>
              {merchant.nid_number || 'N/A'}
            </Text>
          </View>
        </View>
      </View>

      {/* Status Bar */}
      <View style={[styles.preValidationStatusBar, { backgroundColor: GREEN + '08' }]}>
        <View style={styles.statusBarLeft}>
          <View style={[styles.statusDot, { backgroundColor: GREEN }]} />
          <Text style={[styles.statusBarText, { color: isDarkMode ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)' }]}>
            All checks passed
          </Text>
        </View>
        <View style={[styles.statusBarBadge, { backgroundColor: GREEN + '15' }]}>
          <Ionicons name="checkmark-done" size={10} color={GREEN} />
          <Text style={[styles.statusBarBadgeText, { color: GREEN }]}>100%</Text>
        </View>
      </View>
    </View>
  </View>
</SectionHeader>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* NID Documents */}
                  <SectionHeader title="NID Documents" accent={sc} isDarkMode={isDarkMode}>
                    <View style={styles.nidRow}>
                      {nidFrontUrl ? (
                        <Pressable onPress={() => openImg(nidFrontUrl, "NID Front Side")} style={({ pressed }) => [styles.nidCard, { opacity: pressed ? 0.86 : 1, borderColor: isDarkMode ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.09)" }]}>
                          <Image source={{ uri: nidFrontUrl }} style={styles.nidImg} resizeMode="cover" />
                          <LinearGradient colors={["transparent", "rgba(0,0,0,0.55)"]} style={styles.nidOverlay}>
                            <View style={styles.nidLabelRow}>
                              <Ionicons name="card-outline" size={12} color="#fff" />
                              <Text style={styles.nidLabelTxt}>Front Side</Text>
                            </View>
                          </LinearGradient>
                        </Pressable>
                      ) : (
                        <View style={[styles.nidCard, styles.nidCardEmpty, { borderColor: isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)" }]}>
                          <Ionicons name="card-outline" size={28} color={isDarkMode ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.16)"} />
                          <Text style={[styles.nidEmptyTxt, { color: isDarkMode ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.22)" }]}>Front N/A</Text>
                        </View>
                      )}
                      {nidBackUrl ? (
                        <Pressable onPress={() => openImg(nidBackUrl, "NID Back Side")} style={({ pressed }) => [styles.nidCard, { opacity: pressed ? 0.86 : 1, borderColor: isDarkMode ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.09)" }]}>
                          <Image source={{ uri: nidBackUrl }} style={styles.nidImg} resizeMode="cover" />
                          <LinearGradient colors={["transparent", "rgba(0,0,0,0.55)"]} style={styles.nidOverlay}>
                            <View style={styles.nidLabelRow}>
                              <Ionicons name="card-outline" size={12} color="#fff" />
                              <Text style={styles.nidLabelTxt}>Back Side</Text>
                            </View>
                          </LinearGradient>
                        </Pressable>
                      ) : (
                        <View style={[styles.nidCard, styles.nidCardEmpty, { borderColor: isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)" }]}>
                          <Ionicons name="card-outline" size={28} color={isDarkMode ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.16)"} />
                          <Text style={[styles.nidEmptyTxt, { color: isDarkMode ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.22)" }]}>Back N/A</Text>
                        </View>
                      )}
                    </View>
                  </SectionHeader>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Account Information */}
                  <SectionHeader title="Account Information" accent={sc} isDarkMode={isDarkMode}>
                    <DetailRow icon="swap-horizontal-outline" label="Transaction Name" value={merchant.merchant_transaction_name} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="language-outline" label="Display Name (English)" value={merchant.merchant_display_name_en} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="language-outline" label="Display Name (Bangla)" value={merchant.merchant_display_name_bn} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="briefcase-outline" label="Organization Type" value={merchant.organization_type} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="document-text-outline" label="Trade License No" value={merchant.trade_license_no} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="business-outline" label="Trade License Issuer" value={merchant.trade_license_issuer} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="calendar-outline" label="Trade License Expiry" value={merchant.trade_license_expiry_date ? formatDateShort(merchant.trade_license_expiry_date) : null} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="receipt-outline" label="Organization TIN" value={merchant.organization_tin} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="card-outline" label="VAT Registration No" value={merchant.vat_registration_no} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="stats-chart-outline" label="Business Type" value={merchant.business_type_details} iconColor={sc} isDarkMode={isDarkMode} />
                  </SectionHeader>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Addresses */}
                  <SectionHeader title="Addresses" accent={sc} isDarkMode={isDarkMode}>
                    <AddressDisplay address={merchant.registered_address} label="Registered Address" icon="home-outline" isDarkMode={isDarkMode} />
                    <AddressDisplay address={merchant.business_address} label="Business Address" icon="business-outline" isDarkMode={isDarkMode} />
                    <AddressDisplay address={merchant.present_address} label="Present Address" icon="location-outline" isDarkMode={isDarkMode} />
                    <AddressDisplay address={merchant.permanent_address} label="Permanent Address" icon="map-outline" isDarkMode={isDarkMode} />
                    <View style={styles.addressFlags}>
                      {merchant.same_as_registered_address && (
                        <View style={[styles.flagChip, { backgroundColor: sc + "10" }]}>
                          <Ionicons name="copy-outline" size={10} color={sc} />
                          <Text style={[styles.flagChipText, { color: sc }]}>Same as Registered</Text>
                        </View>
                      )}
                      {merchant.same_as_present_address && (
                        <View style={[styles.flagChip, { backgroundColor: sc + "10" }]}>
                          <Ionicons name="copy-outline" size={10} color={sc} />
                          <Text style={[styles.flagChipText, { color: sc }]}>Same as Present</Text>
                        </View>
                      )}
                    </View>
                  </SectionHeader>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Personal Information */}
                  <SectionHeader title="Personal Information" accent={sc} isDarkMode={isDarkMode}>
                    <DetailRow icon="person-outline" label="Applicant Name" value={merchant.applicant_name} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="person-outline" label="Applicant Name (Bangla)" value={merchant.applicant_name_bn} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="people-outline" label="Relationship" value={merchant.relationship} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="man-outline" label="Father's Name" value={merchant.father_name} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="woman-outline" label="Mother's Name" value={merchant.mother_name} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="heart-outline" label="Spouse Name" value={merchant.spouse_name} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="flag-outline" label="Nationality" value={merchant.nationality} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="transgender-outline" label="Gender" value={merchant.gender} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="briefcase-outline" label="Occupation" value={merchant.occupation} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="call-outline" label="Emergency Contact" value={merchant.emergency_contact} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="cellular-outline" label="Emergency MNO" value={merchant.emergency_mno} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="mail-outline" label="Email" value={merchant.email} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="cash-outline" label="Income Source" value={merchant.income_source} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="home-outline" label="Resident Status" value={merchant.resident_status} iconColor={sc} isDarkMode={isDarkMode} />
                  </SectionHeader>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Identification */}
                  <SectionHeader title="Identification" accent={sc} isDarkMode={isDarkMode}>
                    <DetailRow icon="card-outline" label="ID Type" value={merchant.id_type} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="document-text-outline" label="ID Number" value={merchant.id_number} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="receipt-outline" label="TIN Number" value={merchant.tin_number} iconColor={sc} isDarkMode={isDarkMode} />
                  </SectionHeader>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Bank Accounts */}
                  <SectionHeader title="Bank Information" accent={sc} isDarkMode={isDarkMode}>
                    {merchant.bank_accounts?.length > 0 ? (
                      merchant.bank_accounts.map((acc, idx) => (
                        <View key={idx} style={styles.bankCard}>
                          <View style={styles.bankHeader}>
                            <LinearGradient colors={[sc + "15", sc + "05"]} style={styles.bankGradient} />
                            <Text style={[styles.bankNumber, { color: sc }]}>Account {idx + 1}</Text>
                          </View>
                          <View style={styles.bankDetails}>
                            <DetailRow icon="business-outline" label="Bank Name" value={acc.bank_name} iconColor={sc} isDarkMode={isDarkMode} />
                            <DetailRow icon="card-outline" label="Account No" value={acc.account_no} iconColor={sc} isDarkMode={isDarkMode} />
                            <DetailRow icon="person-outline" label="Account Name" value={acc.account_name} iconColor={sc} isDarkMode={isDarkMode} />
                            <DetailRow icon="git-branch-outline" label="Branch" value={acc.branch_name} iconColor={sc} isDarkMode={isDarkMode} />
                            <DetailRow icon="location-outline" label="Bank District" value={acc.bank_district} iconColor={sc} isDarkMode={isDarkMode} />
                            <DetailRow icon="code-outline" label="Routing No" value={acc.routing_no} iconColor={sc} isDarkMode={isDarkMode} />
                          </View>
                        </View>
                      ))
                    ) : (
                      <Text style={[styles.emptyText, { color: textSecondaryColor }]}>No bank accounts added</Text>
                    )}
                    <DetailRow icon="trending-up-outline" label="Settlement Rate" value={merchant.settlement_rate ? `${merchant.settlement_rate}%` : null} iconColor={sc} valueColor={sc} isDarkMode={isDarkMode} />
                  </SectionHeader>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Nominees */}
                  <SectionHeader title="Nominees" accent={sc} isDarkMode={isDarkMode}>
                    {merchant.nominees?.length > 0 ? (
                      merchant.nominees.map((nom, idx) => (
                        <View key={idx} style={styles.nomineeCard}>
                          <View style={styles.nomineeHeader}>
                            <View style={[styles.nomineeBadge, { backgroundColor: sc + "15" }]}>
                              <Text style={[styles.nomineeBadgeText, { color: sc }]}>{idx + 1}</Text>
                            </View>
                            <Text style={[styles.nomineeName, { color: sc }]} numberOfLines={1}>{nom.name}</Text>
                            <Text style={[styles.nomineePercentage, { color: textSecondaryColor }]}>{nom.percentage}%</Text>
                          </View>
                          <View style={styles.nomineeDetails}>
                            <DetailRow icon="location-outline" label="Address" value={nom.address} iconColor={sc} isDarkMode={isDarkMode} />
                            <DetailRow icon="people-outline" label="Relation" value={nom.relation} iconColor={sc} isDarkMode={isDarkMode} />
                          </View>
                        </View>
                      ))
                    ) : (
                      <Text style={[styles.emptyText, { color: textSecondaryColor }]}>No nominees added</Text>
                    )}
                  </SectionHeader>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Introducer */}
                  <SectionHeader title="Introducer Information" accent={sc} isDarkMode={isDarkMode}>
                    <DetailRow icon="person-outline" label="Introducer Name" value={merchant.introducer_name} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="card-outline" label="Introducer Account No" value={merchant.introducer_account_no} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="business-outline" label="Introducer Agency" value={merchant.introducer_agency_name} iconColor={sc} isDarkMode={isDarkMode} />
                  </SectionHeader>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Merchant Configuration */}
                  <SectionHeader title="Merchant Configuration" accent={sc} isDarkMode={isDarkMode}>
                    <DetailRow icon="apps-outline" label="Merchant Category" value={merchant.merchant_category} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="pricetag-outline" label="Merchant Type" value={merchant.merchant_type} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="briefcase-outline" label="Business Category" value={merchant.merchant_business_category} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="code-outline" label="Category Code" value={merchant.category_code} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="storefront-outline" label="Shop Name" value={merchant.shop_name} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="qr-code-outline" label="Payment Services" value={merchant.selected_payment_services?.join(", ")} iconColor={sc} isDarkMode={isDarkMode} />
                    <DetailRow icon="cash-outline" label="Settlements" value={merchant.selected_settlements?.join(", ")} iconColor={sc} isDarkMode={isDarkMode} />
                  </SectionHeader>

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Settlement Details */}
                  {(merchant.settlement_rate || merchant.settlement_period || merchant.show_auto_settlement) && (
                    <SectionHeader title="Settlement Details" accent={sc} isDarkMode={isDarkMode}>
                      <DetailRow icon="pricetag-outline" label="Settlement Rate" value={merchant.settlement_rate ? `${merchant.settlement_rate}%` : null} iconColor={sc} isDarkMode={isDarkMode} />
                      {merchant.show_auto_settlement && (
                        <>
                          <DetailRow icon="sync-outline" label="Auto Settlement" value="Enabled" iconColor={sc} valueColor={sc} isDarkMode={isDarkMode} />
                          <DetailRow icon="calendar-outline" label="Period" value={merchant.settlement_period} iconColor={sc} isDarkMode={isDarkMode} />
                          {merchant.settlement_period === 'Manual' && (
                            <DetailRow icon="options-outline" label="Range" value={merchant.settlement_range} iconColor={sc} isDarkMode={isDarkMode} />
                          )}
                          {merchant.settlement_hour && (
                            <DetailRow icon="time-outline" label="Time" value={`${merchant.settlement_hour}:${merchant.settlement_minute || '00'}`} iconColor={sc} isDarkMode={isDarkMode} />
                          )}
                          <DetailRow icon="business-outline" label="Settlement Bank" value={merchant.auto_settlement_bank} iconColor={sc} isDarkMode={isDarkMode} />
                        </>
                      )}
                      {!merchant.show_auto_settlement && (
                        <DetailRow icon="sync-off-outline" label="Auto Settlement" value="Disabled" iconColor="#6B7280" isDarkMode={isDarkMode} />
                      )}
                    </SectionHeader>
                  )}

                  <View style={[styles.div, { backgroundColor: divColor }]} />

                  {/* Documents */}
                  <SectionHeader title="Uploaded Documents" accent={sc} isDarkMode={isDarkMode}>
                    {merchant.documents?.length > 0 ? (
                      <View style={styles.docGrid}>
                        {merchant.documents.map((doc, i) => {
                          const isImg = (doc.doc_mime_type || "").startsWith("image/");
                          let storedFilename = doc.doc_name || doc.name;
                          if (doc.doc_url) {
                            const urlParts = doc.doc_url.split('/');
                            storedFilename = urlParts[urlParts.length - 1];
                          }
                          const displayType = doc.doc_type || doc.type || 'Document';
                          return (
                            <Pressable
                              key={i}
                              onPress={() => setDocViewer(doc)}
                              style={({ pressed }) => [styles.docCard, { opacity: pressed ? 0.78 : 1, borderColor: sc + "30", backgroundColor: sc + "08" }]}
                            >
                              <View style={[styles.docIcon, { backgroundColor: sc + "20" }]}>
                                <Ionicons name={isImg ? "image-outline" : "document-text-outline"} size={22} color={sc} />
                              </View>
                              <Text style={[styles.docTypeLabel, { color: sc }]} numberOfLines={1}>{displayType}</Text>
                              <Text style={[styles.docNameLabel, { color: textSecondaryColor }]} numberOfLines={2}>{storedFilename}</Text>
                              <View style={[styles.docBadge, { backgroundColor: sc + "14" }]}>
                                <Ionicons name="eye-outline" size={10} color={sc} />
                                <Text style={[styles.docBadgeTxt, { color: sc }]}>View</Text>
                              </View>
                            </Pressable>
                          );
                        })}
                      </View>
                    ) : (
                      <Text style={[styles.noDoc, { color: textSecondaryColor }]}>No documents uploaded</Text>
                    )}
                  </SectionHeader>
                </>
              )}
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: divColor }]}>
              <Pressable onPress={onClose} style={({ pressed }) => [{ opacity: pressed ? 0.82 : 1, borderRadius: 16, overflow: "hidden", width: "100%" }]}>
                <LinearGradient colors={s.gradient} style={styles.footerBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  <Ionicons name="close" size={16} color="#fff" />
                  <Text style={styles.footerBtnTxt}>Close Details</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>

      <FullImageModal visible={fullImgVisible} imageUrl={fullImgUrl} title={fullImgTitle} onClose={() => { setFullImgVisible(false); setFullImgUrl(null); }} />
      <DocViewerModal doc={docViewer} visible={!!docViewer} onClose={() => setDocViewer(null)} isDarkMode={isDarkMode} statusColor={sc} />
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Overlay & Sheet
  overlay: { flex: 1, justifyContent: "flex-end" },
  sheet: { 
    height: SHEET_HEIGHT, 
    borderTopLeftRadius: 28, 
    borderTopRightRadius: 28, 
    overflow: "hidden", 
    shadowColor: "#000", 
    shadowOffset: { width: 0, height: -6 }, 
    shadowOpacity: 0.22, 
    shadowRadius: 22, 
    elevation: 16 
  },
  
  // Header
  headerGrad: { paddingTop: 0, paddingBottom: 18, paddingHorizontal: 18, position: "relative", overflow: "hidden" },
  blob1: { position: "absolute", width: 160, height: 160, borderRadius: 80, backgroundColor: "rgba(255,255,255,0.08)", top: -50, right: -40 },
  blob2: { position: "absolute", width: 90, height: 90, borderRadius: 45, backgroundColor: "rgba(255,255,255,0.06)", bottom: -25, left: 60 },
  handleWrap: { 
  alignItems: "center", 
  paddingTop: 10, 
  paddingBottom: 14,
  width: '100%',  // Add this
  minHeight: 30,  // Add this - makes it easier to touch
},
handle: { 
  width: 40, 
  height: 4, 
  borderRadius: 2,
  // Removed backgroundColor from here as it's now inline
},
  hRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 12 },
  hLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  hAvatar: { width: 52, height: 52, borderRadius: 15, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "rgba(255,255,255,0.30)" },
  hAvatarTxt: { fontSize: 18, fontWeight: "800", color: "#fff" },
  hBiz: { fontSize: 16, fontWeight: "800", color: "#fff" },
  hId: { fontSize: 10, color: "rgba(255,255,255,0.55)", marginTop: 3 },
  createdDateRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  createdDateText: { fontSize: 9, color: "rgba(255,255,255,0.50)" },
  closeBtn: { width: 32, height: 32, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.20)", alignItems: "center", justifyContent: "center" },
  hFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  statusPill: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  statusPillTxt: { color: "#fff", fontSize: 11, fontWeight: "700" },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  dateTxt: { fontSize: 11, color: "rgba(255,255,255,0.68)" },

  // Body
  body: { flex: 1, paddingHorizontal: 16, paddingTop: 8 },
  div: { height: 1, marginHorizontal: 0, marginBottom: 22 },

  // Tabs
  tabSelector: { 
    flexDirection: "row", 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderBottomWidth: 1, 
    borderBottomColor: "rgba(0,0,0,0.06)" 
  },
  tabButton: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 6, 
    paddingVertical: 8, 
    paddingHorizontal: 16, 
    borderBottomWidth: 2, 
    borderBottomColor: "transparent" 
  },
  tabButtonActive: { borderBottomWidth: 2 },
  tabButtonPressed: { opacity: 0.7 },
  tabButtonText: { fontSize: 13, fontWeight: "600" },

  // Banner
  banner: { 
    flexDirection: "row", 
    alignItems: "flex-start", 
    gap: 10, 
    marginHorizontal: 16, 
    marginTop: 12, 
    marginBottom: 2, 
    padding: 13, 
    borderRadius: 13, 
    borderWidth: 1 
  },
  bannerRow: { alignItems: "center" },
  bannerTitle: { fontSize: 12, fontWeight: "700", marginBottom: 3 },
  bannerBody: { fontSize: 11, lineHeight: 16, opacity: 0.85 },

  // Detail Row
  detailRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 13, gap: 10 },
  detailIconBg: { width: 30, height: 30, borderRadius: 9, alignItems: "center", justifyContent: "center", marginTop: 1, flexShrink: 0 },
  detailContent: { flex: 1 },
  detailLabel: { fontSize: 10, fontWeight: "600", letterSpacing: 0.4, textTransform: "uppercase", marginBottom: 2 },
  detailValue: { fontSize: 13, fontWeight: "600", lineHeight: 19 },

  // Section
  sectionWrap: { marginBottom: 22 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 14 },
  sectionBar: { width: 3, height: 13, borderRadius: 2 },
  sectionTitle: { fontSize: 10, fontWeight: "700", letterSpacing: 0.9, textTransform: "uppercase" },

  // Info Chip
  infoChip: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "space-between", 
    paddingHorizontal: 12, 
    paddingVertical: 8, 
    borderRadius: 10, 
    borderWidth: 1,
    marginBottom: 8 
  },
  infoChipLabel: { fontSize: 11, fontWeight: "500" },
  infoChipValue: { fontSize: 12, fontWeight: "700" },

  // Profile
  profileContainer: { alignItems: "center", marginBottom: 24, marginTop: 8 },
  profilePhotoWrapper: { marginBottom: 16 },
  profilePhotoContainer: { position: "relative" },
  profilePhoto: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: "#fff", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  verifiedBadge: { position: "absolute", bottom: 2, right: 2, width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#fff", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  profilePhotoPlaceholder: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center", borderWidth: 2, borderStyle: "dashed" },
  businessName: { fontSize: 20, fontWeight: "800", textAlign: "center", marginBottom: 4 },
  statsRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  statItem: { alignItems: "center", paddingHorizontal: 16 },
  statValue: { fontSize: 20, fontWeight: "800" },
  statLabel: { fontSize: 10, fontWeight: "500", marginTop: 2 },
  statDivider: { width: 1, height: 30 },
  scoreBarContainer: { width: "100%", marginTop: 8 },
  scoreBarBg: { height: 6, borderRadius: 3, overflow: "hidden", marginBottom: 6 },
  scoreBarFill: { height: "100%", borderRadius: 3 },
  scoreBarLabel: { fontSize: 11, fontWeight: "600", textAlign: "center" },

  // Pre-validation Modern Styles - Reduced Font Sizes
preValidationModernContainer: {
  marginBottom: 4,
},
preValidationCard: {
  borderRadius: 14,
  borderWidth: 1,
  overflow: 'hidden',
  position: 'relative',
  padding: 14,
},
preValidationCardGradient: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  height: 60,
},
preValidationHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 12,
},
preValidationHeaderLeft: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 10,
},
verificationBadgeContainer: {
  width: 34,
  height: 34,
  borderRadius: 10,
  alignItems: 'center',
  justifyContent: 'center',
},
preValidationTitle: {
  fontSize: 13,
  fontWeight: '700',
},
preValidationSubtitle: {
  fontSize: 10,
  marginTop: 1,
},
verifiedBadgeModern: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 3,
  paddingHorizontal: 10,
  paddingVertical: 4,
  borderRadius: 16,
},
verifiedBadgeText: {
  fontSize: 10,
  fontWeight: '600',
},
preValidationDivider: {
  height: 1,
  marginBottom: 12,
},
preValidationGrid: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: 8,
  marginBottom: 12,
},
preValidationItem: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
  flex: 1,
  minWidth: '45%',
  padding: 8,
  borderRadius: 10,
  borderWidth: 1,
},
preValidationIconContainer: {
  width: 28,
  height: 28,
  borderRadius: 7,
  alignItems: 'center',
  justifyContent: 'center',
},
preValidationItemContent: {
  flex: 1,
},
preValidationItemLabel: {
  fontSize: 8,
  fontWeight: '600',
  letterSpacing: 0.3,
  textTransform: 'uppercase',
},
preValidationItemValue: {
  fontSize: 11,
  fontWeight: '600',
  marginTop: 1,
},
preValidationStatusBar: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingHorizontal: 12,
  paddingVertical: 8,
  borderRadius: 10,
},
statusBarLeft: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
},
statusDot: {
  width: 5,
  height: 5,
  borderRadius: 2.5,
},
statusBarText: {
  fontSize: 10,
  fontWeight: '500',
},
statusBarBadge: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 3,
  paddingHorizontal: 8,
  paddingVertical: 3,
  borderRadius: 10,
},
statusBarBadgeText: {
  fontSize: 9,
  fontWeight: '700',
},
  validBanner: { flexDirection: "row", alignItems: "center", gap: 7, padding: 10, borderRadius: 10, borderWidth: 1, marginTop: 4 },
  validTxt: { fontSize: 11, fontWeight: "600" },

  // NID
  nidRow: { flexDirection: "row", gap: 10 },
  nidCard: { flex: 1, borderRadius: 14, overflow: "hidden", borderWidth: 1, height: 130 },
  nidImg: { width: "100%", height: "100%" },
  nidOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, paddingVertical: 8, paddingHorizontal: 10 },
  nidLabelRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  nidLabelTxt: { color: "#fff", fontSize: 11, fontWeight: "700" },
  nidCardEmpty: { alignItems: "center", justifyContent: "center", gap: 6, borderStyle: "dashed" },
  nidEmptyTxt: { fontSize: 10, fontWeight: "500" },

  // Address Flags
  addressFlags: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  flagChip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  flagChipText: { fontSize: 10, fontWeight: "600" },

  // Bank
  bankCard: { marginBottom: 12, borderRadius: 10, overflow: "hidden", borderWidth: 0.5, borderColor: "rgba(0,0,0,0.08)" },
  bankHeader: { paddingHorizontal: 12, paddingVertical: 8, position: "relative", overflow: "hidden" },
  bankGradient: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  bankNumber: { fontSize: 11, fontWeight: "600" },
  bankDetails: { paddingHorizontal: 12, paddingBottom: 12 },

  // Nominee
  nomineeCard: { marginBottom: 12, borderRadius: 10, overflow: "hidden", borderWidth: 0.5, borderColor: "rgba(0,0,0,0.08)" },
  nomineeHeader: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "rgba(0,0,0,0.02)" },
  nomineeBadge: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center", marginRight: 10 },
  nomineeBadgeText: { fontSize: 11, fontWeight: "700" },
  nomineeName: { fontSize: 13, fontWeight: "600", flex: 1 },
  nomineePercentage: { fontSize: 12, fontWeight: "700" },
  nomineeDetails: { paddingHorizontal: 12, paddingBottom: 12 },

  // Documents
  docGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  docCard: { width: (width - 32 - 32 - 10) / 3, borderRadius: 14, borderWidth: 1, padding: 12, alignItems: "center", gap: 6 },
  docIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  docTypeLabel: { fontSize: 10, fontWeight: "700", textAlign: "center" },
  docNameLabel: { fontSize: 9, textAlign: "center", fontWeight: "500" },
  docBadge: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  docBadgeTxt: { fontSize: 9, fontWeight: "700" },
  noDoc: { fontSize: 13, fontWeight: "500", textAlign: "center", paddingVertical: 12 },

  // Footer
  footer: { paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: StyleSheet.hairlineWidth },
  footerBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 16 },
  footerBtnTxt: { color: "#fff", fontSize: 15, fontWeight: "700" },

  // History
  historyContainer: { marginBottom: 16 },
  historyHeader: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "space-between", 
    padding: 14, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: "rgba(0,0,0,0.06)" 
  },
  historyHeaderPressed: { opacity: 0.7 },
  historyHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  historyHeaderTitle: { fontSize: 15, fontWeight: "700" },
  historyBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  historyBadgeText: { fontSize: 11, fontWeight: "700" },
  historyTimeline: { marginTop: 12, paddingLeft: 8 },
  timelineItem: { flexDirection: "row", marginBottom: 16 },
  timelineLeft: { alignItems: "center", marginRight: 12, width: 24 },
  timelineDot: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center", zIndex: 1 },
  timelineLine: { width: 2, flex: 1, marginTop: 2 },
  timelineContent: { flex: 1 },
  timelineHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  timelineLabel: { fontSize: 13, fontWeight: "600" },
  timelineDate: { fontSize: 10, fontWeight: "500" },
  timelineDescription: { fontSize: 12, lineHeight: 16 },

  // Full Image Modal
  fimRoot: { flex: 1, justifyContent: "center", alignItems: "center" },
  fimContainer: { width: "100%", alignItems: "center", paddingHorizontal: 16 },
  fimTitle: { color: "rgba(255,255,255,0.75)", fontSize: 13, fontWeight: "600", marginBottom: 12, letterSpacing: 0.3 },
  fimImage: { width: "100%", height: height * 0.62, borderRadius: 16 },
  fimCloseBtn: { position: "absolute", top: 52, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" },

  // Document Viewer
  dvOverlay: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 18 },
  dvBox: { width: "100%", borderRadius: 24, overflow: "hidden", maxHeight: height * 0.78 },
  dvHeader: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  dvIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  dvName: { fontSize: 13, fontWeight: "700" },
  dvType: { fontSize: 11, fontWeight: "600", marginTop: 2 },
  dvCloseBtn: { width: 32, height: 32, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  dvPreview: { minHeight: 240, alignItems: "center", justifyContent: "center", padding: 14 },
  dvPreviewImg: { width: "100%", height: 280, borderRadius: 12 },
  dvPdfWrap: { alignItems: "center", gap: 14, padding: 20 },
  dvPdfIcon: { width: 90, height: 90, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  dvPdfName: { fontSize: 15, fontWeight: "700", textAlign: "center" },
  dvOpenBtn: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 12 },
  dvOpenBtnTxt: { color: "#fff", fontSize: 14, fontWeight: "700" },
  dvFooterBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 15 },
  dvFooterTxt: { color: "#fff", fontSize: 15, fontWeight: "700" },

  // Empty
  emptyText: { textAlign: "center", paddingVertical: 16, fontSize: 12 },
});

export { ApplicationDetailsModal };