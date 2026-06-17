// components/DraftPreviewModal.js
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Modal, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function DraftPreviewModal({ visible, onClose, draft, primaryColor, textColor, textSecondaryColor, borderColor, isDarkMode }) {
  
  useEffect(() => {
    if (visible && draft) {
      console.log('🔍 DraftPreviewModal opened - Draft ID:', draft.id);
      console.log('📊 Draft Data Summary:', {
        businessName: draft.businessName,
        ownerName: draft.ownerName,
        progress: draft.progress,
        currentStep: draft.currentStep,
        lastEdited: draft.lastEdited,
        hasFormData: !!draft.formData,
        hasPreValidationData: !!draft.preValidationData,
        bankAccountsCount: draft.bankAccounts?.length || 0,
        nomineesCount: draft.nominees?.length || 0
      });
      
      // Log pre-validation data if available
      if (draft.preValidationData) {
        console.log('✅ Pre-validation Data:', {
          isWalletValid: draft.preValidationData.isWalletValid,
          isNidValid: draft.preValidationData.isNidValid,
          isProfilePhotoTaken: draft.preValidationData.isProfilePhotoTaken,
          isFaceMatchDone: draft.preValidationData.isFaceMatchDone,
          walletNumber: draft.preValidationData.walletNumber,
          nidNumber: draft.preValidationData.nidNumber,
          dateOfBirth: draft.preValidationData.dateOfBirth,
          applicantName: draft.preValidationData.applicantName,
          businessName: draft.preValidationData.merchantDisplayNameEn
        });
      }
      
      // Log form data
      if (draft.formData) {
        console.log('📋 Form Data Summary:', {
          merchantTransactionName: draft.formData.merchantTransactionName,
          merchantDisplayNameEn: draft.formData.merchantDisplayNameEn,
          organizationType: draft.formData.organizationType,
          applicantName: draft.formData.applicantName,
          email: draft.formData.email
        });
      }
    }
  }, [visible, draft]);

  if (!draft) {
    console.log('⚠️ DraftPreviewModal: No draft data provided');
    return null;
  }

  // Helper function to get value from preValidationData or formData
  const getValue = (key, fallback = 'N/A') => {
    if (draft.preValidationData && draft.preValidationData[key] && draft.preValidationData[key] !== '') {
      return draft.preValidationData[key];
    }
    if (draft.formData && draft.formData[key] && draft.formData[key] !== '') {
      return draft.formData[key];
    }
    return fallback;
  };

  const preValidationData = draft.preValidationData || {};
  const formData = draft.formData || {};
  const bankAccounts = draft.bankAccounts || [];
  const nominees = draft.nominees || [];

  // Get business name from multiple sources
  const businessName = getValue('merchantDisplayNameEn', getValue('merchantTransactionName', draft.businessName || 'Unnamed Business'));
  const ownerName = getValue('applicantName', draft.ownerName || 'Not specified');

  const renderSection = (title, icon, data, sectionKey) => {
    const hasData = Object.values(data).some(v => v && v !== '');
    if (!hasData) {
      console.log(`📭 Section "${title}" has no data to display`);
      return null;
    }
    
    console.log(`📄 Rendering section "${title}" with data:`, data);
    
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name={icon} size={20} color={primaryColor} />
          <Text style={[styles.sectionTitle, { color: primaryColor }]}>{title}</Text>
        </View>
        <View style={[styles.sectionContent, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }]}>
          {Object.entries(data).map(([key, value]) => {
            if (!value || value === '') return null;
            const label = key.replace(/([A-Z])/g, ' $1').trim();
            return (
              <View key={key} style={styles.row}>
                <Text style={[styles.label, { color: textSecondaryColor }]}>{label}:</Text>
                <Text style={[styles.value, { color: textColor }]} numberOfLines={2}>{value.toString()}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <BlurView intensity={isDarkMode ? 40 : 60} tint={isDarkMode ? 'dark' : 'light'} style={styles.modalOverlay}>
        <View style={[styles.container, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FFFFFF' }]}>
          {/* Header */}
          <LinearGradient colors={[primaryColor, primaryColor + 'CC']} style={styles.header}>
            <Text style={styles.headerTitle}>Application Preview</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#fff" />
            </Pressable>
          </LinearGradient>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            {/* Business Info */}
            <View style={styles.businessCard}>
              <Text style={[styles.businessName, { color: textColor }]}>{businessName}</Text>
              <Text style={[styles.ownerName, { color: textSecondaryColor }]}>{ownerName}</Text>
              <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { backgroundColor: borderColor }]}>
                  <LinearGradient colors={[primaryColor, primaryColor + 'CC']} style={[styles.progressFill, { width: `${draft.progress}%` }]} />
                </View>
                <Text style={[styles.progressText, { color: primaryColor }]}>{draft.progress}% Complete</Text>
              </View>
            </View>

            {/* Pre-Validation Status */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="shield-checkmark" size={20} color={primaryColor} />
                <Text style={[styles.sectionTitle, { color: primaryColor }]}>Pre-Validation Status</Text>
              </View>
              <View style={[styles.sectionContent, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }]}>
                <View style={styles.row}>
                  <Text style={[styles.label, { color: textSecondaryColor }]}>Wallet Verification:</Text>
                  <Text style={[styles.value, { color: preValidationData?.isWalletValid ? '#10B981' : '#f44336' }]}>
                    {preValidationData?.isWalletValid ? '✓ Verified' : 'Not verified'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={[styles.label, { color: textSecondaryColor }]}>NID Verification:</Text>
                  <Text style={[styles.value, { color: preValidationData?.isNidValid ? '#10B981' : '#f44336' }]}>
                    {preValidationData?.isNidValid ? '✓ Verified' : 'Not verified'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={[styles.label, { color: textSecondaryColor }]}>Profile Photo:</Text>
                  <Text style={[styles.value, { color: preValidationData?.profilePhoto ? '#10B981' : '#f44336' }]}>
                    {preValidationData?.profilePhoto ? '✓ Captured' : 'Not captured'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={[styles.label, { color: textSecondaryColor }]}>Face Verification:</Text>
                  <Text style={[styles.value, { color: preValidationData?.isFaceMatchDone ? '#10B981' : '#f44336' }]}>
                    {preValidationData?.isFaceMatchDone ? '✓ Completed' : 'Not completed'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Pre-Validation Details */}
            {(getValue('walletNumber') !== 'N/A' || getValue('nidNumber') !== 'N/A' || getValue('dateOfBirth') !== 'N/A') && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="document-text" size={20} color={primaryColor} />
                  <Text style={[styles.sectionTitle, { color: primaryColor }]}>Pre-Validation Details</Text>
                </View>
                <View style={[styles.sectionContent, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }]}>
                  {getValue('walletNumber') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Wallet Number:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('walletNumber')}</Text>
                    </View>
                  )}
                  {getValue('mno') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>MNO:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('mno')}</Text>
                    </View>
                  )}
                  {getValue('dateOfBirth') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Date of Birth:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('dateOfBirth')}</Text>
                    </View>
                  )}
                  {getValue('nidNumber') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>NID Number:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('nidNumber')}</Text>
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* Account Information */}
            {(getValue('merchantDisplayNameEn') !== 'N/A' || getValue('merchantTransactionName') !== 'N/A' || getValue('organizationType') !== 'N/A') && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="business" size={20} color={primaryColor} />
                  <Text style={[styles.sectionTitle, { color: primaryColor }]}>Account Information</Text>
                </View>
                <View style={[styles.sectionContent, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }]}>
                  {getValue('merchantDisplayNameEn') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Business Name:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('merchantDisplayNameEn')}</Text>
                    </View>
                  )}
                  {getValue('merchantTransactionName') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Transaction Name:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('merchantTransactionName')}</Text>
                    </View>
                  )}
                  {getValue('organizationType') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Organization Type:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('organizationType')}</Text>
                    </View>
                  )}
                  {getValue('tradeLicenseNo') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Trade License No:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('tradeLicenseNo')}</Text>
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* Personal Information */}
            {(getValue('applicantName') !== 'N/A' || getValue('fatherName') !== 'N/A' || getValue('motherName') !== 'N/A' || getValue('email') !== 'N/A') && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="person" size={20} color={primaryColor} />
                  <Text style={[styles.sectionTitle, { color: primaryColor }]}>Personal Information</Text>
                </View>
                <View style={[styles.sectionContent, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }]}>
                  {getValue('applicantName') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Applicant Name:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('applicantName')}</Text>
                    </View>
                  )}
                  {getValue('fatherName') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Father&apos;s Name:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('fatherName')}</Text>
                    </View>
                  )}
                  {getValue('motherName') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Mother&apos;s Name:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('motherName')}</Text>
                    </View>
                  )}
                  {getValue('nationality') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Nationality:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('nationality')}</Text>
                    </View>
                  )}
                  {getValue('gender') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Gender:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('gender')}</Text>
                    </View>
                  )}
                  {getValue('email') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Email:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('email')}</Text>
                    </View>
                  )}
                  {getValue('emergencyContact') !== 'N/A' && (
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Emergency Contact:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{getValue('emergencyContact')}</Text>
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* Bank Accounts */}
            {bankAccounts.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="business" size={20} color={primaryColor} />
                  <Text style={[styles.sectionTitle, { color: primaryColor }]}>Bank Accounts ({bankAccounts.length})</Text>
                </View>
                {bankAccounts.map((acc, idx) => (
                  <View key={idx} style={[styles.sectionContent, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5', marginBottom: 8 }]}>
                    <Text style={[styles.bankTitle, { color: primaryColor }]}>Account {idx + 1}</Text>
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Bank:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{acc.bankName || 'N/A'}</Text>
                    </View>
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Account No:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{acc.accountNo || 'N/A'}</Text>
                    </View>
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Branch:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{acc.branchName || 'N/A'}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Nominees */}
            {nominees.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="people" size={20} color={primaryColor} />
                  <Text style={[styles.sectionTitle, { color: primaryColor }]}>Nominees ({nominees.length})</Text>
                </View>
                {nominees.map((nom, idx) => (
                  <View key={idx} style={[styles.sectionContent, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5', marginBottom: 8 }]}>
                    <Text style={[styles.bankTitle, { color: primaryColor }]}>Nominee {idx + 1}</Text>
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Name:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{nom.name || 'N/A'}</Text>
                    </View>
                    <View style={styles.row}>
                      <Text style={[styles.label, { color: textSecondaryColor }]}>Percentage:</Text>
                      <Text style={[styles.value, { color: textColor }]}>{nom.percentage || 'N/A'}%</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Last Edited */}
            <View style={[styles.footer, { borderTopColor: borderColor }]}>
              <Ionicons name="time-outline" size={14} color={textSecondaryColor} />
              <Text style={[styles.footerText, { color: textSecondaryColor }]}>Last edited: {new Date(draft.lastEdited).toLocaleString()}</Text>
            </View>
          </ScrollView>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  container: {
    flex: 1,
    maxHeight: '90%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  closeBtn: {
    padding: 4,
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  businessCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.03)',
    marginBottom: 20,
  },
  businessName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  ownerName: {
    fontSize: 14,
    marginBottom: 12,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  sectionContent: {
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  bankTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 16,
    marginTop: 8,
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 11,
  },
});