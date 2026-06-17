// app/Drafts.js - WITH SHARED LOADING SPINNER
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable,
  RefreshControl, Alert, Dimensions, Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Navbar from "../components/Navbar";
import BottomNavbar from "../components/BottomNavbar";
import DraftPreviewModal from "../components/DraftPreviewModal";
import { useTheme } from "../constants/ThemeContext";
import { useLoading } from "../constants/LoadingContext";
import { DraftService } from "../services/DraftService";

const { width } = Dimensions.get('window');

// Step name mapping
const STEP_NAMES = {
  1: 'Account Info', 2: 'Registered Address', 3: 'Business Address',
  4: 'Bank Info', 5: 'Introducer Info', 6: 'Nominee Info',
  7: 'Personal Info', 8: 'Present Address', 9: 'Permanent Address',
  10: 'Identification', 11: 'Documents', 12: 'Merchant Config', 13: 'Summary',
};

function getPreValidationStatus(draft) {
  const p = draft.preValidationData || {};
  const completed = [p.isWalletValid, p.isNidValid, p.isProfilePhotoTaken, p.isFaceMatchDone].filter(Boolean).length;
  return { completed, total: 4, allCompleted: completed === 4 };
}

// Draft Card Component
function DraftCard({ draft, index, theme, isDarkMode, onContinue, onDelete, onView }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay: index * 100, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 400, delay: index * 100, useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePressIn = () => Animated.spring(scaleAnim, { toValue: 0.98, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();

  const preStatus = getPreValidationStatus(draft);
  const stepName = STEP_NAMES[draft.currentStep] || `Step ${draft.currentStep}`;
  const progress = draft.progress || 0;
  const lastEdited = new Date(draft.lastEdited);
  const isToday = new Date().toDateString() === lastEdited.toDateString();
  const timeLabel = isToday
    ? lastEdited.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : lastEdited.toLocaleDateString([], { month: 'short', day: 'numeric' });

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY }, { scale: scaleAnim }],
        marginBottom: 16,
      }}
    >
      <Pressable
        onPress={() => onContinue(draft)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            backgroundColor: isDarkMode ? '#1C1C2E' : '#FFFFFF',
            borderColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
          },
        ]}
      >
        {/* Top Gradient Bar */}
        <LinearGradient
          colors={[theme.primary, theme.primaryDark || theme.primary]}
          style={styles.cardTopBar}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />

        {/* Card Content */}
        <View style={styles.cardContent}>
          {/* Header Row */}
          <View style={styles.cardHeader}>
            <View style={styles.businessInfo}>
              <Text style={[styles.businessName, { color: theme.text }]} numberOfLines={1}>
                {draft.businessName || 'Unnamed Business'}
              </Text>
              <Text style={[styles.ownerName, { color: theme.textSecondary }]} numberOfLines={1}>
                {draft.preValidationData?.applicantName || draft.formData?.applicantName || 'Owner information pending'}
              </Text>
            </View>
            <View style={styles.actionButtons}>
              <Pressable
                onPress={() => onView(draft)}
                style={[styles.iconBtn, { backgroundColor: theme.primary + '12' }]}
                hitSlop={8}
              >
                <Ionicons name="eye-outline" size={18} color={theme.primary} />
              </Pressable>
              <Pressable
                onPress={() => onDelete(draft.id)}
                style={[styles.iconBtn, { backgroundColor: '#ef444412' }]}
                hitSlop={8}
              >
                <Ionicons name="trash-outline" size={18} color="#ef4444" />
              </Pressable>
            </View>
          </View>

          {/* Progress Section */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressLabel, { color: theme.textSecondary }]}>Completion Progress</Text>
              <Text style={[styles.progressPercent, { color: theme.primary }]}>{progress}%</Text>
            </View>
            <View style={styles.progressBarTrack}>
              <LinearGradient
                colors={[theme.primary, theme.primaryDark || theme.primary]}
                style={[styles.progressBarFill, { width: `${progress}%` }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
            </View>
          </View>

          {/* Status Row */}
          <View style={styles.statusRow}>
            {/* Pre-validation Status */}
            <View style={styles.statusItem}>
              <View style={[
                styles.statusIcon,
                preStatus.allCompleted ? styles.statusSuccess : styles.statusPending
              ]}>
                <Ionicons 
                  name={preStatus.allCompleted ? "checkmark" : "time-outline"} 
                  size={12} 
                  color="#fff" 
                />
              </View>
              <Text style={[styles.statusText, { color: theme.textSecondary }]}>
                {preStatus.allCompleted ? 'Pre-Validated' : `${preStatus.completed}/${preStatus.total} Validated`}
              </Text>
            </View>

            {/* Step Status */}
            <View style={styles.statusItem}>
              <View style={[styles.statusIcon, { backgroundColor: theme.primary + '20' }]}>
                <Ionicons name="layers-outline" size={12} color={theme.primary} />
              </View>
              <Text style={[styles.statusText, { color: theme.textSecondary }]}>
                Step {draft.currentStep}: {stepName}
              </Text>
            </View>

            {/* Time */}
            <View style={styles.statusItem}>
              <View style={styles.statusIcon}>
                <Ionicons name="time-outline" size={12} color={theme.textSecondary} />
              </View>
              <Text style={[styles.statusText, { color: theme.textSecondary }]}>
               Last Updated : {timeLabel}
              </Text>
            </View>
          </View>

          {/* Continue Button */}
          <Pressable
            onPress={() => onContinue(draft)}
            style={({ pressed }) => [
              styles.continueBtn,
              { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={styles.continueBtnText}>Continue Application</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// Empty State Component
function EmptyState({ theme, onStart }) {
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -10, duration: 1500, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.emptyContainer}>
      <Animated.View style={[styles.emptyIconWrapper, { transform: [{ translateY: floatAnim }] }]}>
        <LinearGradient
          colors={[theme.primary + '20', theme.primary + '08']}
          style={styles.emptyIconBg}
        >
          <Ionicons name="folder-open-outline" size={60} color={theme.primary} />
        </LinearGradient>
      </Animated.View>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>No Drafts Found</Text>
      <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        Your saved applications will appear here
      </Text>
      <Pressable
        onPress={onStart}
        style={({ pressed }) => [
          styles.emptyButton,
          { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <Ionicons name="add-circle-outline" size={20} color="#fff" />
        <Text style={styles.emptyButtonText}>Start New Application</Text>
      </Pressable>
    </View>
  );
}

// Main Component
export default function Drafts() {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  const { showLoading, hideLoading } = useLoading();

  const [refreshing, setRefreshing] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [selectedDraft, setSelectedDraft] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadDrafts = async () => {
    try {
      const list = await DraftService.getDraftsList();
      const full = [];
      for (const d of list) {
        const fd = await DraftService.loadDraft(d.id);
        if (fd) full.push(fd);
      }
      setDrafts(full);
    } catch (error) {
      console.error('Error loading drafts:', error);
    }
  };
  
const loadData = async () => {
  // Remove showLoading call
  try {
    await loadDrafts();
  } catch (error) {
    console.error('Error loading data:', error);
  } finally {
    setIsLoading(false);
  }
};

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDrafts();
    setRefreshing(false);
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Draft',
      'Are you sure you want to delete this draft? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            showLoading('Deleting draft...');
            await DraftService.deleteDraft(id);
            await loadDrafts();
            hideLoading();
          }
        },
      ]
    );
  };

  const handleContinue = (draft) => {
    router.push({ pathname: '/AddMerchant', params: { draftId: draft.id } });
  };

  const handleView = (draft) => {
    setSelectedDraft(draft);
    setShowPreview(true);
  };


  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? '#0F0F1A' : '#F8F9FC' }]}>
      <Navbar title="Drafts" />

      {drafts.length === 0 ? (
        <EmptyState theme={theme} onStart={() => router.push('/AddMerchant')} />
      ) : (
        <>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.headerTitle, { color: theme.text }]}>Saved Drafts</Text>
              <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
                You have {drafts.length} saved application{drafts.length !== 1 ? 's' : ''}
              </Text>
            </View>
            <Pressable
              onPress={() => router.push('/AddMerchant')}
              style={[styles.newDraftBtn, { backgroundColor: theme.primary }]}
            >
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.newDraftBtnText}>New</Text>
            </Pressable>
          </View>

          {/* Drafts List */}
          <ScrollView
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={theme.primary}
                colors={[theme.primary]}
              />
            }
          >
            {drafts.map((draft, index) => (
              <DraftCard
                key={draft.id}
                draft={draft}
                index={index}
                theme={theme}
                isDarkMode={isDarkMode}
                onContinue={handleContinue}
                onDelete={handleDelete}
                onView={handleView}
              />
            ))}
          </ScrollView>
        </>
      )}

      <BottomNavbar />

      {/* Preview Modal */}
      {showPreview && (
        <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
          <BlurView
            intensity={isDarkMode ? 60 : 80}
            tint={isDarkMode ? 'dark' : 'light'}
            style={StyleSheet.absoluteFillObject}
          />
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setShowPreview(false)} />
          <View style={styles.modalWrapper} pointerEvents="box-none">
            <DraftPreviewModal
              visible={showPreview}
              onClose={() => setShowPreview(false)}
              draft={selectedDraft}
              primaryColor={theme.primary}
              textColor={theme.text}
              textSecondaryColor={theme.textSecondary}
              borderColor={theme.border}
              isDarkMode={isDarkMode}
              isEmbedded
            />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  newDraftBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  newDraftBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  
  // Card Styles
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardTopBar: {
    height: 4,
    width: '100%',
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  businessInfo: {
    flex: 1,
    marginRight: 12,
  },
  businessName: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  ownerName: {
    fontSize: 13,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Progress Section
  progressSection: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: '700',
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  
  // Status Row
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusSuccess: {
    backgroundColor: '#10B981',
  },
  statusPending: {
    backgroundColor: '#f59e0b',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  
  // Continue Button
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
  },
  continueBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  
  // Empty State
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyIconWrapper: {
    marginBottom: 24,
  },
  emptyIconBg: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 32,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 30,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  
  // Modal
  modalWrapper: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
});