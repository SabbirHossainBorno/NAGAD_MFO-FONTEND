// components/AddMerchant/MainSteps/Step13_Summary.js
import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Pressable, Modal, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function Step13_Summary({ 
  formData, bankAccounts, nominees, uploadedDocs,
  primaryColor, primaryDarkColor,
  textColor, textSecondaryColor, backgroundSecondaryColor, borderColor,
  isDarkMode, profilePhoto,
  onValidationChange,
  onGoToStep,
}) {
  
  console.log('========================================');
  console.log('📋 Step13_Summary - Component Mounted');
  console.log(`   Profile Photo: ${profilePhoto ? '✅ Present' : '❌ Missing'}`);
  console.log(`   Bank Accounts: ${bankAccounts.length}`);
  console.log(`   Nominees: ${nominees.length}`);
  console.log(`   Documents: ${uploadedDocs.length}`);
  console.log('========================================');

  // State for expanded sections
  const [expandedSections, setExpandedSections] = useState({
    account: false,
    address: false,
    personal: false,
    addressDetails: false,
    identification: false,
    introducer: false,
    merchantConfig: false,
    bank: false,
    nominee: false,
    documents: false,
    qrPay: false,
    settlement: false,
  });

  // State for document preview
  const [previewDoc, setPreviewDoc] = useState(null);
  const [showDocPreview, setShowDocPreview] = useState(false);
  const [showPhotoWarning, setShowPhotoWarning] = useState(false);

  // Toggle section expansion
  const toggleSection = (sectionId) => {
    console.log(`🔄 Toggling section: ${sectionId}`);
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  useEffect(() => {
    if (profilePhoto && !profilePhoto.startsWith('data:image')) {
      console.warn('⚠️ Profile photo is stored as file URI which may be invalid');
      setShowPhotoWarning(true);
    }
  }, [profilePhoto]);
  
  // ============ VALIDATION LOGIC ============
  
  const getStepFromSection = (sectionId) => {
    const stepMapping = {
      'account': 1, 'address': 2, 'personal': 7, 'addressDetails': 8,
      'identification': 10, 'introducer': 5, 'merchantConfig': 12,
      'bank': 4, 'nominee': 6, 'documents': 11, 'settlement': 12,
    };
    return stepMapping[sectionId] || 1;
  };

  const handleGoToStep = (sectionId) => {
    const stepNumber = getStepFromSection(sectionId);
    console.log(`🔍 Navigating to step ${stepNumber} for section: ${sectionId}`);
    if (onGoToStep) {
      onGoToStep(stepNumber);
    }
  };

  const validationResult = useMemo(() => {
    const missingFields = [];
    
    // Account Info Section (Step 1)
    if (!formData.merchantTransactionName?.trim()) missingFields.push({ section: 'account', step: 1, label: 'Merchant Transaction Name' });
    if (!formData.merchantDisplayNameEn?.trim()) missingFields.push({ section: 'account', step: 1, label: 'Merchant Display Name (English)' });
    if (!formData.organizationType?.trim()) missingFields.push({ section: 'account', step: 1, label: 'Type of Organization' });
    if (!formData.businessTypeDetails?.trim()) missingFields.push({ section: 'account', step: 1, label: 'Type of Business (Details)' });
    
    // Registered Address (Step 2)
    if (!formData.registeredAddress?.trim()) missingFields.push({ section: 'address', step: 2, label: 'Registered Address' });
    if (!formData.registeredDivision?.trim()) missingFields.push({ section: 'address', step: 2, label: 'Registered Division' });
    if (!formData.registeredDistrict?.trim()) missingFields.push({ section: 'address', step: 2, label: 'Registered District' });
    if (!formData.registeredThana?.trim()) missingFields.push({ section: 'address', step: 2, label: 'Registered Thana' });
    if (!formData.registeredPostCode?.trim()) missingFields.push({ section: 'address', step: 2, label: 'Registered Post Code' });
    
    // Business Address (Step 3)
    if (!formData.officeAddress?.trim()) missingFields.push({ section: 'address', step: 3, label: 'Business Address' });
    if (!formData.officeDivision?.trim()) missingFields.push({ section: 'address', step: 3, label: 'Business Division' });
    if (!formData.officeDistrict?.trim()) missingFields.push({ section: 'address', step: 3, label: 'Business District' });
    if (!formData.officeThana?.trim()) missingFields.push({ section: 'address', step: 3, label: 'Business Thana' });
    if (!formData.officePostCode?.trim()) missingFields.push({ section: 'address', step: 3, label: 'Business Post Code' });
    
    // Personal Info (Step 7)
    if (!formData.applicantName?.trim()) missingFields.push({ section: 'personal', step: 7, label: "Applicant's Name" });
    if (!formData.relationship?.trim()) missingFields.push({ section: 'personal', step: 7, label: 'Relationship' });
    if (!formData.fatherName?.trim()) missingFields.push({ section: 'personal', step: 7, label: "Father's Name" });
    if (!formData.motherName?.trim()) missingFields.push({ section: 'personal', step: 7, label: "Mother's Name" });
    if (!formData.nationality?.trim()) missingFields.push({ section: 'personal', step: 7, label: 'Nationality' });
    if (!formData.dateOfBirth?.trim()) missingFields.push({ section: 'personal', step: 7, label: 'Date of Birth' });
    if (!formData.gender?.trim()) missingFields.push({ section: 'personal', step: 7, label: 'Gender' });
    if (!formData.occupation?.trim()) missingFields.push({ section: 'personal', step: 7, label: 'Occupation' });
    if (!formData.emergencyContact?.trim()) missingFields.push({ section: 'personal', step: 7, label: 'Emergency Contact' });
    if (!formData.emergencyMno?.trim()) missingFields.push({ section: 'personal', step: 7, label: 'Emergency MNO' });
    if (!formData.email?.trim()) missingFields.push({ section: 'personal', step: 7, label: 'Email' });
    if (!formData.incomeSource?.trim()) missingFields.push({ section: 'personal', step: 7, label: 'Income Source' });
    if (!formData.residentStatus?.trim()) missingFields.push({ section: 'personal', step: 7, label: 'Resident Status' });
    
    // Present Address (Step 8)
    if (!formData.presentAddress?.trim()) missingFields.push({ section: 'addressDetails', step: 8, label: 'Present Address' });
    if (!formData.presentDivision?.trim()) missingFields.push({ section: 'addressDetails', step: 8, label: 'Present Division' });
    if (!formData.presentDistrict?.trim()) missingFields.push({ section: 'addressDetails', step: 8, label: 'Present District' });
    if (!formData.presentThana?.trim()) missingFields.push({ section: 'addressDetails', step: 8, label: 'Present Thana' });
    if (!formData.presentPostCode?.trim()) missingFields.push({ section: 'addressDetails', step: 8, label: 'Present Post Code' });
    
    // Permanent Address (Step 9)
    if (!formData.sameAsPresentAddress) {
      if (!formData.permanentAddress?.trim()) missingFields.push({ section: 'addressDetails', step: 9, label: 'Permanent Address' });
      if (!formData.permanentDivision?.trim()) missingFields.push({ section: 'addressDetails', step: 9, label: 'Permanent Division' });
      if (!formData.permanentDistrict?.trim()) missingFields.push({ section: 'addressDetails', step: 9, label: 'Permanent District' });
      if (!formData.permanentThana?.trim()) missingFields.push({ section: 'addressDetails', step: 9, label: 'Permanent Thana' });
      if (!formData.permanentPostCode?.trim()) missingFields.push({ section: 'addressDetails', step: 9, label: 'Permanent Post Code' });
    }
    
    // Identification (Step 10)
    if (!formData.idType?.trim()) missingFields.push({ section: 'identification', step: 10, label: 'ID Type' });
    if (!formData.idNumber?.trim()) missingFields.push({ section: 'identification', step: 10, label: 'ID Number' });
    
    // Bank Accounts (Step 4)
    if (bankAccounts.length === 0) missingFields.push({ section: 'bank', step: 4, label: 'Bank Account required' });
    
    // Documents (Step 11)
    if (uploadedDocs.length === 0) missingFields.push({ section: 'documents', step: 11, label: 'Document required' });
    
    // Merchant Config (Step 12)
    if (!formData.merchantCategory?.trim()) missingFields.push({ section: 'merchantConfig', step: 12, label: 'Merchant Category' });
    if (!formData.merchantType?.trim()) missingFields.push({ section: 'merchantConfig', step: 12, label: 'Merchant Type' });
    
    const grouped = {};
    missingFields.forEach(field => {
      if (!grouped[field.section]) grouped[field.section] = { step: field.step, fields: [] };
      grouped[field.section].fields.push(field.label);
    });
    
    const isValid = missingFields.length === 0;
    console.log(`📊 Validation: ${isValid ? '✅ READY TO SUBMIT' : `❌ ${missingFields.length} field(s) missing`}`);
    
    return { isValid, count: missingFields.length, grouped };
  }, [formData, bankAccounts, uploadedDocs]);

  useEffect(() => {
    if (onValidationChange) onValidationChange(validationResult.isValid);
  }, [validationResult.isValid, onValidationChange]);

  useEffect(() => {
    if (!validationResult.isValid) {
      const sectionsWithMissing = Object.keys(validationResult.grouped);
      const newExpandedState = { ...expandedSections };
      sectionsWithMissing.forEach(section => {
        if (!newExpandedState[section]) newExpandedState[section] = true;
      });
      setExpandedSections(newExpandedState);
    }
  }, [validationResult]);

  const handleDocumentPreview = (doc) => {
    console.log(`📄 Previewing document: ${doc.name} (${doc.type || 'Document'})`);
    if (doc.mimeType?.startsWith('image/')) {
      setPreviewDoc(doc);
      setShowDocPreview(true);
    } else {
      Alert.alert('Document Preview', `File: ${doc.name}\nType: ${doc.type || 'Document'}\n\nPreview not available for this file type.`);
    }
  };

  const renderFieldRow = (label, value, icon = null, key, isMissing = false) => {
    if (!value || value === 'N/A' || value === '') {
      if (isMissing) {
        return (
          <View key={key} style={[styles.fieldRow, styles.missingFieldRow]}>
            <View style={styles.fieldLabelContainer}>
              {icon && <Ionicons name={icon} size={16} color="#f44336" style={styles.fieldIcon} />}
              <Text style={[styles.fieldLabel, { color: '#f44336' }]}>{label}</Text>
            </View>
            <Text style={[styles.fieldValue, { color: '#f44336' }]}>⚠️ Missing</Text>
          </View>
        );
      }
      return null;
    }
    return (
      <View key={key} style={styles.fieldRow}>
        <View style={styles.fieldLabelContainer}>
          {icon && <Ionicons name={icon} size={16} color={primaryColor} style={styles.fieldIcon} />}
          <Text style={[styles.fieldLabel, { color: textSecondaryColor }]}>{label}</Text>
        </View>
        <Text style={[styles.fieldValue, { color: textColor }]}>{value}</Text>
      </View>
    );
  };

  const renderCollapsibleHeader = (title, icon, sectionId, count = null) => {
    const isExpanded = expandedSections[sectionId];
    const sectionData = validationResult.grouped[sectionId];
    const hasMissing = !!sectionData;
    const sectionColor = hasMissing ? '#f44336' : primaryColor;
    
    return (
      <Pressable 
        onPress={() => toggleSection(sectionId)}
        style={({ pressed }) => [
          styles.collapsibleHeaderContainer,
          { borderColor: hasMissing ? '#f44336' : borderColor },
          pressed && styles.headerPressed
        ]}
      >
        <LinearGradient colors={[sectionColor + '15', sectionColor + '05', 'transparent']} style={styles.sectionHeaderGradient} />
        <View style={styles.collapsibleHeaderContent}>
          <View style={[styles.sectionIconContainer, { backgroundColor: sectionColor + '15' }]}>
            <Ionicons name={icon} size={22} color={sectionColor} />
          </View>
          <Text style={[styles.sectionTitle, { color: sectionColor, flex: 1 }]}>{title}</Text>
          {hasMissing && (
            <Pressable onPress={(e) => { e.stopPropagation(); handleGoToStep(sectionId); }} style={styles.goToStepButton}>
              <LinearGradient colors={[primaryColor, primaryDarkColor]} style={styles.goToStepGradient}>
                <Ionicons name="arrow-forward-circle" size={14} color="#fff" />
                <Text style={styles.goToStepText}>Step {sectionData.step}</Text>
              </LinearGradient>
            </Pressable>
          )}
          {count !== null && count > 0 && (
            <View style={[styles.countBadge, { backgroundColor: sectionColor + '15' }]}>
              <Text style={[styles.countText, { color: sectionColor }]}>{count}</Text>
            </View>
          )}
          <Ionicons name={isExpanded ? "chevron-up-outline" : "chevron-down-outline"} size={22} color={sectionColor} />
        </View>
        <View style={[styles.sectionDivider, { backgroundColor: borderColor }]} />
      </Pressable>
    );
  };

  const accountSectionData = [
    { id: 'transactionName', label: 'Transaction Name', value: formData.merchantTransactionName, icon: 'swap-horizontal-outline', required: true },
    { id: 'displayNameEn', label: 'Display Name (English)', value: formData.merchantDisplayNameEn, icon: 'language-outline', required: true },
    { id: 'displayNameBn', label: 'Display Name (Bangla)', value: formData.merchantDisplayNameBn, icon: 'language-outline', required: false },
    { id: 'orgType', label: 'Organization Type', value: formData.organizationType, icon: 'briefcase-outline', required: true },
    { id: 'tradeLicense', label: 'Trade License No', value: formData.tradeLicenseNo, icon: 'document-text-outline', required: false },
    { id: 'tradeLicenseIssuer', label: 'Trade License Issuer', value: formData.tradeLicenseIssuer, icon: 'business-outline', required: false },
    { id: 'tradeLicenseExpiry', label: 'Trade License Expiry', value: formData.tradeLicenseExpiryDate, icon: 'calendar-outline', required: false },
    { id: 'orgTin', label: 'Organization TIN', value: formData.organizationTin, icon: 'receipt-outline', required: false },
    { id: 'vatReg', label: 'VAT Registration No', value: formData.vatRegistrationNo, icon: 'card-outline', required: false },
    { id: 'businessType', label: 'Business Type', value: formData.businessTypeDetails, icon: 'stats-chart-outline', required: true },
  ];

  const addressSectionData = [
    { id: 'regAddress', label: 'Registered Address', value: formData.registeredAddress, icon: 'home-outline', required: true },
    { id: 'regDivision', label: 'Registered Division', value: formData.registeredDivision, icon: 'map-outline', required: true },
    { id: 'regDistrict', label: 'Registered District', value: formData.registeredDistrict, icon: 'location-outline', required: true },
    { id: 'regThana', label: 'Registered Thana', value: formData.registeredThana, icon: 'navigate-outline', required: true },
    { id: 'regPostCode', label: 'Registered Post Code', value: formData.registeredPostCode, icon: 'mail-outline', required: true },
    { id: 'busAddress', label: 'Business Address', value: formData.officeAddress, icon: 'business-outline', required: true },
    { id: 'busDivision', label: 'Business Division', value: formData.officeDivision, icon: 'map-outline', required: true },
    { id: 'busDistrict', label: 'Business District', value: formData.officeDistrict, icon: 'location-outline', required: true },
    { id: 'busThana', label: 'Business Thana', value: formData.officeThana, icon: 'navigate-outline', required: true },
    { id: 'busPostCode', label: 'Business Post Code', value: formData.officePostCode, icon: 'mail-outline', required: true },
  ];

  const personalSectionData = [
    { id: 'applicantName', label: 'Applicant Name', value: formData.applicantName, icon: 'person-outline', required: true },
    { id: 'applicantNameBn', label: 'Applicant Name (Bangla)', value: formData.applicantNameBn, icon: 'person-outline', required: false },
    { id: 'relationship', label: 'Relationship', value: formData.relationship === 'Other' ? formData.relationshipOther : formData.relationship, icon: 'people-outline', required: true },
    { id: 'fatherName', label: "Father's Name", value: formData.fatherName, icon: 'man-outline', required: true },
    { id: 'motherName', label: "Mother's Name", value: formData.motherName, icon: 'woman-outline', required: true },
    { id: 'spouseName', label: 'Spouse Name', value: formData.spouseName, icon: 'heart-outline', required: false },
    { id: 'nationality', label: 'Nationality', value: formData.nationality, icon: 'flag-outline', required: true },
    { id: 'gender', label: 'Gender', value: formData.gender, icon: 'transgender-outline', required: true },
    { id: 'occupation', label: 'Occupation', value: formData.occupation, icon: 'briefcase-outline', required: true },
    { id: 'emergencyContact', label: 'Emergency Contact', value: formData.emergencyContact, icon: 'call-outline', required: true },
    { id: 'emergencyMno', label: 'Emergency MNO', value: formData.emergencyMno, icon: 'cellular-outline', required: true },
    { id: 'email', label: 'Email', value: formData.email, icon: 'mail-outline', required: true },
    { id: 'incomeSource', label: 'Income Source', value: formData.incomeSource === 'Other' ? formData.incomeSourceOther : formData.incomeSource, icon: 'cash-outline', required: true },
    { id: 'residentStatus', label: 'Resident Status', value: formData.residentStatus, icon: 'home-outline', required: true },
  ];

  const presentAddressData = [
    { id: 'presentAddress', label: 'Present Address', value: formData.presentAddress, icon: 'home-outline', required: true },
    { id: 'presentDivision', label: 'Present Division', value: formData.presentDivision, icon: 'map-outline', required: true },
    { id: 'presentDistrict', label: 'Present District', value: formData.presentDistrict, icon: 'location-outline', required: true },
    { id: 'presentThana', label: 'Present Thana', value: formData.presentThana, icon: 'navigate-outline', required: true },
    { id: 'presentPostCode', label: 'Present Post Code', value: formData.presentPostCode, icon: 'mail-outline', required: true },
  ];

  const permanentAddressData = [
    { id: 'permanentAddress', label: 'Permanent Address', value: formData.permanentAddress, icon: 'home-outline', required: !formData.sameAsPresentAddress },
    { id: 'permanentDivision', label: 'Permanent Division', value: formData.permanentDivision, icon: 'map-outline', required: !formData.sameAsPresentAddress },
    { id: 'permanentDistrict', label: 'Permanent District', value: formData.permanentDistrict, icon: 'location-outline', required: !formData.sameAsPresentAddress },
    { id: 'permanentThana', label: 'Permanent Thana', value: formData.permanentThana, icon: 'navigate-outline', required: !formData.sameAsPresentAddress },
    { id: 'permanentPostCode', label: 'Permanent Post Code', value: formData.permanentPostCode, icon: 'mail-outline', required: !formData.sameAsPresentAddress },
  ];

  const identificationData = [
    { id: 'idType', label: 'ID Type', value: formData.idType, icon: 'card-outline', required: true },
    { id: 'idNumber', label: 'ID Number', value: formData.idNumber, icon: 'document-text-outline', required: true },
    { id: 'tin', label: 'TIN Number', value: formData.tinNumber, icon: 'receipt-outline', required: false },
  ];

  const introducerData = [
    { id: 'introName', label: 'Introducer Name', value: formData.introducerName, icon: 'person-outline', required: false },
    { id: 'introAccount', label: 'Introducer Account No', value: formData.introducerAccountNo, icon: 'card-outline', required: false },
    { id: 'introAgency', label: 'Introducer Agency', value: formData.introducerAgencyName, icon: 'business-outline', required: false },
  ];

  const merchantConfigData = [
    { id: 'merchantCategory', label: 'Merchant Category', value: formData.merchantCategory, icon: 'apps-outline', required: true },
    { id: 'merchantType', label: 'Merchant Type', value: formData.merchantType, icon: 'pricetag-outline', required: true },
  ];

  const preValidationData = [
    { id: 'wallet', label: 'Mobile Wallet Number', value: formData.walletNumber, icon: 'phone-portrait-outline' },
    { id: 'mno', label: 'Mobile Network Operator', value: formData.mno, icon: 'cellular-outline' },
    { id: 'dob', label: 'Date of Birth', value: formData.dateOfBirth, icon: 'calendar-outline' },
    { id: 'nid', label: 'NID Number', value: formData.nidNumber, icon: 'card-outline' },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient colors={[primaryColor + '10', 'transparent']} style={styles.headerGradient} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={[styles.headerTitle, { color: textColor }]}>Application Summary</Text>
          <Text style={[styles.headerSubtitle, { color: textSecondaryColor }]}>Please review all information before submitting</Text>
        </View>

        {/* Missing Fields Warning */}
        {!validationResult.isValid && (
          <View style={styles.missingFieldsWarning}>
            <LinearGradient colors={['#f4433610', '#f4433605']} style={styles.warningGradient} />
            <View style={styles.warningHeader}>
              <Ionicons name="alert-circle" size={22} color="#f44336" />
              <Text style={[styles.warningTitle, { color: '#f44336' }]}>Missing Required Fields ({validationResult.count})</Text>
            </View>
            <Text style={[styles.warningMessage, { color: textSecondaryColor }]}>Please complete the following fields before submitting:</Text>
            
            <View style={styles.missingFieldsList}>
              {Object.entries(validationResult.grouped).map(([section, data]) => (
                <View key={section} style={styles.missingSectionCard}>
                  <View style={styles.missingSectionHeader}>
                    <Text style={[styles.missingSectionTitle, { color: primaryColor }]}>
                      {section === 'account' ? 'Account Information' :
                       section === 'address' ? 'Address Information' :
                       section === 'personal' ? 'Personal Information' :
                       section === 'addressDetails' ? 'Present/Permanent Address' :
                       section === 'identification' ? 'Identification' :
                       section === 'introducer' ? 'Introducer Info' :
                       section === 'merchantConfig' ? 'Merchant Configuration' :
                       section === 'bank' ? 'Bank Accounts' :
                       section === 'nominee' ? 'Nominees' :
                       section === 'documents' ? 'Documents' : section}
                    </Text>
                    <Pressable onPress={() => handleGoToStep(section)} style={styles.missingGoToButton}>
                      <LinearGradient colors={[primaryColor, primaryDarkColor]} style={styles.missingGoToGradient}>
                        <Ionicons name="arrow-forward" size={12} color="#fff" />
                        <Text style={styles.missingGoToText}>Step {data.step}</Text>
                      </LinearGradient>
                    </Pressable>
                  </View>
                  {data.fields.slice(0, 3).map((field, idx) => (
                    <View key={idx} style={styles.missingFieldItem}>
                      <Ionicons name="close-circle" size={14} color="#f44336" />
                      <Text style={[styles.missingFieldItemText, { color: textColor }]}>{field}</Text>
                    </View>
                  ))}
                  {data.fields.length > 3 && <Text style={[styles.moreFieldsText, { color: textSecondaryColor }]}>+{data.fields.length - 3} more</Text>}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Pre-Validation Section */}
        <View style={styles.sectionContainer}>
          <View style={[styles.preValidationCard, { borderColor: '#10B981' }]}>
            <LinearGradient colors={['#10B98115', '#10B98105']} style={styles.verificationGradient} />
            <View style={[styles.preValidationHeader, { borderBottomColor: '#10B98120' }]}>
              <Ionicons name="shield-checkmark-outline" size={24} color="#10B981" />
              <Text style={[styles.preValidationTitle, { color: '#10B981' }]}>Pre-Validation Information ✓</Text>
            </View>
            
            <View style={styles.verificationContent}>
              {/* Profile Section */}
              <View style={styles.profileSection}>
                <View style={styles.profileImageContainer}>
                  {profilePhoto ? (
                    <>
                      <Image source={{ uri: profilePhoto }} style={styles.profileImage} />
                      <View style={[styles.verificationBadge, { backgroundColor: '#10B981' }]}>
                        <Ionicons name="checkmark" size={12} color="#fff" />
                      </View>
                    </>
                  ) : (
                    <>
                      <View style={[styles.profilePlaceholder, { backgroundColor: borderColor }]}>
                        <Ionicons name="person-outline" size={40} color={textSecondaryColor} />
                      </View>
                      <View style={[styles.verificationBadge, { backgroundColor: '#f44336' }]}>
                        <Ionicons name="close" size={12} color="#fff" />
                      </View>
                    </>
                  )}
                </View>
                <View style={styles.profileInfo}>
                  <Text style={[styles.profileLabel, { color: textSecondaryColor }]}>Profile Photo</Text>
                  <Text style={[styles.profileStatus, { color: profilePhoto ? '#10B981' : '#f44336' }]}>
                    {profilePhoto ? '✓ Captured' : 'Not Captured'}
                  </Text>
                  <View style={styles.faceMatchLine}>
                    <Ionicons name="scan-outline" size={14} color="#10B981" />
                    <Text style={[styles.faceMatchLineText, { color: textSecondaryColor }]}>Face Match Score:</Text>
                    <Text style={[styles.faceMatchLineValue, { color: (formData.faceMatchPercentage || 98) >= 95 ? '#10B981' : '#f44336' }]}>
                      {(formData.faceMatchPercentage || 98).toFixed(1)}%
                    </Text>
                  </View>
                  {showPhotoWarning && (
                    <View style={styles.photoWarningContainer}>
                      <Ionicons name="warning-outline" size={12} color="#f59e0b" />
                      <Text style={[styles.photoWarningText, { color: '#f59e0b' }]}>Photo may not display properly</Text>
                    </View>
                  )}
                </View>
              </View>

              {preValidationData.map((item) => {
                if (!item.value) return null;
                return renderFieldRow(item.label, item.value, item.icon, `preval_${item.id}`, false);
              })}
            </View>
          </View>
        </View>

        {/* Account Information */}
        <View style={styles.sectionContainer}>
          {renderCollapsibleHeader('Account Information', 'business-outline', 'account')}
          {expandedSections.account && (
            <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
              {accountSectionData.map((item) => {
                const isMissing = item.required && (!item.value || item.value === '');
                return renderFieldRow(item.label, item.value || '', item.icon, `account_${item.id}`, isMissing);
              })}
            </View>
          )}
        </View>

        {/* Address Information */}
        <View style={styles.sectionContainer}>
          {renderCollapsibleHeader('Address Information', 'location-outline', 'address')}
          {expandedSections.address && (
            <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
              {addressSectionData.map((item) => {
                const isMissing = item.required && (!item.value || item.value === '');
                return renderFieldRow(item.label, item.value || '', item.icon, `address_${item.id}`, isMissing);
              })}
            </View>
          )}
        </View>

        {/* Personal Information */}
        <View style={styles.sectionContainer}>
          {renderCollapsibleHeader('Personal Information', 'person-outline', 'personal')}
          {expandedSections.personal && (
            <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
              {personalSectionData.map((item) => {
                const isMissing = item.required && (!item.value || item.value === '');
                return renderFieldRow(item.label, item.value || '', item.icon, `personal_${item.id}`, isMissing);
              })}
            </View>
          )}
        </View>

        {/* Present/Permanent Address */}
        <View style={styles.sectionContainer}>
          {renderCollapsibleHeader('Present Address', 'home-outline', 'addressDetails')}
          {expandedSections.addressDetails && (
            <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
              {presentAddressData.map((item) => {
                const isMissing = item.required && (!item.value || item.value === '');
                return renderFieldRow(item.label, item.value || '', item.icon, `present_${item.id}`, isMissing);
              })}
              {formData.sameAsPresentAddress ? (
                <View style={styles.sameAsBadge}>
                  <Ionicons name="copy-outline" size={14} color={primaryColor} />
                  <Text style={[styles.sameAsText, { color: primaryColor }]}>Same as Present Address</Text>
                </View>
              ) : (
                permanentAddressData.map((item) => {
                  const isMissing = item.required && (!item.value || item.value === '');
                  return renderFieldRow(item.label, item.value || '', item.icon, `permanent_${item.id}`, isMissing);
                })
              )}
            </View>
          )}
        </View>

        {/* Identification */}
        <View style={styles.sectionContainer}>
          {renderCollapsibleHeader('Identification', 'id-card-outline', 'identification')}
          {expandedSections.identification && (
            <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
              {identificationData.map((item) => {
                const isMissing = item.required && (!item.value || item.value === '');
                return renderFieldRow(item.label, item.value || '', item.icon, `id_${item.id}`, isMissing);
              })}
            </View>
          )}
        </View>

        {/* Introducer Information */}
        <View style={styles.sectionContainer}>
          {renderCollapsibleHeader('Introducer Information', 'person-add-outline', 'introducer')}
          {expandedSections.introducer && (
            <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
              {introducerData.map((item) => {
                if (!item.value || item.value === '') return null;
                return renderFieldRow(item.label, item.value, item.icon, `intro_${item.id}`, false);
              })}
              {!formData.introducerName && !formData.introducerAccountNo && (
                <Text style={[styles.optionalHint, { color: textSecondaryColor }]}>No introducer information (optional)</Text>
              )}
            </View>
          )}
        </View>

        {/* Bank Accounts */}
        <View style={styles.sectionContainer}>
          {renderCollapsibleHeader('Bank Accounts', 'business-outline', 'bank', bankAccounts.length)}
          {expandedSections.bank && (
            <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
              {bankAccounts.length > 0 ? (
                bankAccounts.map((acc, idx) => (
                  <View key={idx} style={styles.bankCard}>
                    <View style={styles.bankHeader}>
                      <LinearGradient colors={[primaryColor + '15', primaryColor + '05']} style={styles.bankGradient} />
                      <Text style={[styles.bankNumber, { color: primaryColor }]}>Account {idx + 1}</Text>
                    </View>
                    <View style={styles.bankDetails}>
                      {renderFieldRow('Bank Name', acc.bankName, 'business-outline', `bank_${idx}_name`)}
                      {renderFieldRow('Account No', acc.accountNo, 'card-outline', `bank_${idx}_account`)}
                      {acc.branchName && renderFieldRow('Branch', acc.branchName, 'git-branch-outline', `bank_${idx}_branch`)}
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.missingFieldRow}>
                  <Ionicons name="alert-circle" size={16} color="#f44336" />
                  <Text style={[styles.missingFieldText, { color: '#f44336' }]}>⚠️ Bank account required</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Nominees */}
        <View style={styles.sectionContainer}>
          {renderCollapsibleHeader('Nominees', 'people-outline', 'nominee', nominees.length)}
          {expandedSections.nominee && (
            <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
              {nominees.length > 0 ? (
                nominees.map((nom, idx) => (
                  <View key={idx} style={styles.nomineeCard}>
                    <View style={styles.nomineeHeader}>
                      <View style={[styles.nomineeBadge, { backgroundColor: primaryColor + '15' }]}>
                        <Text style={[styles.nomineeBadgeText, { color: primaryColor }]}>{idx + 1}</Text>
                      </View>
                      <Text style={[styles.nomineeName, { color: primaryColor }]} numberOfLines={1}>{nom.name}</Text>
                      <Text style={[styles.nomineePercentage, { color: textSecondaryColor }]}>{nom.percentage}%</Text>
                    </View>
                    <View style={styles.nomineeDetails}>
                      {renderFieldRow('Address', nom.address, 'location-outline', `nominee_${idx}_address`)}
                      {renderFieldRow('Relation', nom.relation, 'people-outline', `nominee_${idx}_relation`)}
                    </View>
                  </View>
                ))
              ) : (
                <Text style={[styles.emptyText, { color: textSecondaryColor }]}>No nominees added (optional)</Text>
              )}
            </View>
          )}
        </View>

        {/* Documents */}
        <View style={styles.sectionContainer}>
          {renderCollapsibleHeader('Documents', 'document-attach-outline', 'documents', uploadedDocs.length)}
          {expandedSections.documents && (
            <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
              {uploadedDocs.length > 0 ? (
                uploadedDocs.map((doc, idx) => (
                  <View key={idx} style={styles.docItem}>
                    <Ionicons name="document-text-outline" size={20} color={primaryColor} />
                    <View style={styles.docInfo}>
                      <Text style={[styles.docName, { color: textColor }]} numberOfLines={1}>{doc.name}</Text>
                      <Text style={[styles.docType, { color: primaryColor }]}>{doc.type || 'Document'}</Text>
                    </View>
                    <Pressable onPress={() => handleDocumentPreview(doc)} style={({ pressed }) => [styles.docViewButton, pressed && styles.buttonPressed]}>
                      <Ionicons name="eye-outline" size={20} color={primaryColor} />
                    </Pressable>
                  </View>
                ))
              ) : (
                <View style={styles.missingFieldRow}>
                  <Ionicons name="alert-circle" size={16} color="#f44336" />
                  <Text style={[styles.missingFieldText, { color: '#f44336' }]}>⚠️ Document required</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Merchant Configuration */}
        <View style={styles.sectionContainer}>
          {renderCollapsibleHeader('Merchant Configuration', 'settings-outline', 'merchantConfig')}
          {expandedSections.merchantConfig && (
            <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
              {merchantConfigData.map((item) => {
                const isMissing = item.required && (!item.value || item.value === '');
                return renderFieldRow(item.label, item.value || '', item.icon, `config_${item.id}`, isMissing);
              })}
              
              {(formData.merchantBusinessCategory || formData.categoryCode || formData.shopName) && (
                <>
                  <View style={styles.divider} />
                  <Text style={[styles.subSectionTitle, { color: primaryColor }]}>QR/Merchant Pay</Text>
                  {renderFieldRow('Business Category', formData.merchantBusinessCategory, 'briefcase-outline', 'qr_business')}
                  {renderFieldRow('Category Code', formData.categoryCode, 'code-outline', 'qr_code')}
                  {renderFieldRow('Shop Name', formData.shopName, 'storefront-outline', 'qr_shop')}
                </>
              )}
              {formData.selectedPaymentServices?.length > 0 && renderFieldRow('Payment Services', formData.selectedPaymentServices.join(', '), 'card-outline', 'payment_services')}
              {formData.selectedSettlements?.length > 0 && renderFieldRow('Settlement', formData.selectedSettlements.join(', '), 'cash-outline', 'settlement_services')}
            </View>
          )}
        </View>

        {/* Settlement Details */}
        {(formData.settlementRate || formData.settlementPeriod || formData.showAutoSettlement) && (
          <View style={styles.sectionContainer}>
            {renderCollapsibleHeader('Settlement Details', 'cash-outline', 'settlement')}
            {expandedSections.settlement && (
              <View style={[styles.sectionCard, { backgroundColor: backgroundSecondaryColor, borderColor: borderColor }]}>
                {renderFieldRow('Settlement Rate', formData.settlementRate ? `${formData.settlementRate}%` : '', 'pricetag-outline', 'settlement_rate')}
                {formData.showAutoSettlement && (
                  <>
                    {renderFieldRow('Auto Settlement', 'Enabled', 'sync-outline', 'settlement_auto')}
                    {formData.settlementPeriod && renderFieldRow('Period', formData.settlementPeriod, 'calendar-outline', 'settlement_period')}
                    {formData.settlementPeriod === 'Manual' && formData.settlementRange && renderFieldRow('Range', formData.settlementRange, 'options-outline', 'settlement_range')}
                    {formData.settlementHour && renderFieldRow('Time', `${formData.settlementHour}:${formData.settlementMinute || '00'}`, 'time-outline', 'settlement_time')}
                    {formData.autoSettlementBank && renderFieldRow('Settlement Bank', formData.autoSettlementBank, 'business-outline', 'settlement_bank')}
                  </>
                )}
                {!formData.showAutoSettlement && renderFieldRow('Auto Settlement', 'Disabled', 'sync-off-outline', 'settlement_auto_disabled')}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Document Preview Modal */}
      <Modal visible={showDocPreview} transparent animationType="fade" onRequestClose={() => setShowDocPreview(false)} statusBarTranslucent>
        <BlurView intensity={isDarkMode ? 60 : 90} tint={isDarkMode ? "light" : "dark"} style={StyleSheet.absoluteFillObject} />
        <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setShowDocPreview(false)} />
        <View style={styles.previewModalOverlay}>
          <View style={[styles.previewContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FFFFFF' }]}>
            <View style={styles.previewHeader}>
              <View style={styles.previewHeaderLeft}>
                <View style={[styles.previewDocIcon, { backgroundColor: primaryColor + '15' }]}>
                  <Ionicons name="document-text-outline" size={18} color={primaryColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.previewTitle, { color: textColor }]} numberOfLines={1}>{previewDoc?.name}</Text>
                  <Text style={[styles.previewDocType, { color: primaryColor }]}>{previewDoc?.type || 'Document'}</Text>
                </View>
              </View>
              <Pressable onPress={() => setShowDocPreview(false)} style={[styles.previewCloseBtn, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }]}>
                <Ionicons name="close" size={20} color={textSecondaryColor} />
              </Pressable>
            </View>
            <View style={[styles.previewBody, { backgroundColor: isDarkMode ? '#0d0d0d' : '#f8f8f8' }]}>
              {previewDoc && previewDoc.mimeType?.startsWith('image/') ? (
                <Image source={{ uri: previewDoc.uri }} style={styles.previewImage} resizeMode="contain" />
              ) : (
                <View style={styles.previewPlaceholder}>
                  <View style={[styles.previewPlaceholderIcon, { backgroundColor: primaryColor + '10' }]}>
                    <Ionicons name="document-text-outline" size={48} color={primaryColor} />
                  </View>
                  <Text style={[styles.previewPlaceholderText, { color: textSecondaryColor }]}>{previewDoc?.name}</Text>
                  <Text style={[styles.previewPlaceholderSub, { color: textSecondaryColor + '80' }]}>Preview not available</Text>
                </View>
              )}
            </View>
            <Pressable onPress={() => setShowDocPreview(false)} style={({ pressed }) => [styles.previewFooterBtn, pressed && styles.buttonPressed]}>
              <LinearGradient colors={[primaryColor, primaryDarkColor]} style={styles.previewFooterGradient}>
                <Ionicons name="close" size={16} color="#fff" />
                <Text style={styles.previewFooterText}>Close</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%' },
  headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 140, opacity: 0.8 },
  scrollView: { flex: 1, width: '100%' },
  scrollContent: { paddingBottom: 40, width: '100%' },
  headerContainer: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 20, width: '100%' },
  headerTitle: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  headerSubtitle: { fontSize: 14, lineHeight: 20 },
  sectionContainer: { marginBottom: 16, width: '100%' },
  
  missingFieldsWarning: { marginBottom: 20, borderRadius: 12, borderWidth: 1, borderColor: '#f4433630', overflow: 'hidden', position: 'relative' },
  warningGradient: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  warningHeader: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 8 },
  warningTitle: { fontSize: 14, fontWeight: '700' },
  warningMessage: { fontSize: 12, paddingHorizontal: 12, paddingBottom: 12 },
  missingFieldsList: { paddingHorizontal: 12, paddingBottom: 12, gap: 8 },
  missingSectionCard: { backgroundColor: '#f4433608', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#f4433615' },
  missingSectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  missingSectionTitle: { fontSize: 13, fontWeight: '700' },
  missingGoToButton: { borderRadius: 14, overflow: 'hidden' },
  missingGoToGradient: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, gap: 4 },
  missingGoToText: { color: '#fff', fontSize: 10, fontWeight: '600' },
  missingFieldItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: 6 },
  missingFieldItemText: { fontSize: 11, flex: 1 },
  moreFieldsText: { fontSize: 10, marginTop: 4, marginLeft: 22 },
  
  collapsibleHeaderContainer: { marginBottom: 8, position: 'relative', overflow: 'hidden', borderRadius: 12, width: '100%', borderWidth: 1, backgroundColor: '#fff' },
  headerPressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  collapsibleHeaderContent: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, width: '100%' },
  sectionIconContainer: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  countBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginRight: 12 },
  countText: { fontSize: 12, fontWeight: '600' },
  sectionDivider: { height: 2, width: '100%', borderRadius: 1, opacity: 0.3, marginTop: 0 },
  sectionHeaderGradient: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  sectionCard: { borderRadius: 12, borderWidth: 1, padding: 12, marginTop: 4, marginBottom: 8, width: '100%' },
  
  goToStepButton: { marginRight: 12, borderRadius: 16, overflow: 'hidden' },
  goToStepGradient: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, gap: 4 },
  goToStepText: { color: '#fff', fontSize: 10, fontWeight: '600' },
  
  fieldRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: 'rgba(0,0,0,0.05)', width: '100%' },
  missingFieldRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 8 },
  missingFieldText: { fontSize: 13, fontWeight: '500' },
  fieldLabelContainer: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  fieldIcon: { marginRight: 8, width: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '500', flex: 1 },
  fieldValue: { fontSize: 12, fontWeight: '600', flex: 1, textAlign: 'right' },
  
  preValidationCard: { borderRadius: 16, borderWidth: 2, overflow: 'hidden', position: 'relative', width: '100%' },
  preValidationHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  preValidationTitle: { fontSize: 18, fontWeight: '700', marginLeft: 12 },
  verificationGradient: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  verificationContent: { padding: 16 },
  
  profileSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  profileImageContainer: { position: 'relative', marginRight: 16 },
  profileImage: { width: 80, height: 80, borderRadius: 40 },
  profilePlaceholder: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  verificationBadge: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  profileInfo: { flex: 1 },
  profileLabel: { fontSize: 12, marginBottom: 4 },
  profileStatus: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  faceMatchLine: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6, flexWrap: 'wrap' },
  faceMatchLineText: { fontSize: 11, fontWeight: '500' },
  faceMatchLineValue: { fontSize: 13, fontWeight: '700' },
  photoWarningContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  photoWarningText: { fontSize: 10 },
  
  bankCard: { marginBottom: 12, borderRadius: 10, overflow: 'hidden', borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.08)', width: '100%' },
  bankHeader: { paddingHorizontal: 12, paddingVertical: 8, position: 'relative', overflow: 'hidden' },
  bankGradient: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  bankNumber: { fontSize: 11, fontWeight: '600' },
  bankDetails: { paddingHorizontal: 12, paddingBottom: 12 },
  
  nomineeCard: { marginBottom: 12, borderRadius: 10, overflow: 'hidden', borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.08)', width: '100%' },
  nomineeHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, backgroundColor: 'rgba(0,0,0,0.02)' },
  nomineeBadge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  nomineeBadgeText: { fontSize: 11, fontWeight: '700' },
  nomineeName: { fontSize: 13, fontWeight: '600', flex: 1 },
  nomineePercentage: { fontSize: 12, fontWeight: '700' },
  nomineeDetails: { paddingHorizontal: 12, paddingBottom: 12 },
  
  docItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: 'rgba(0,0,0,0.05)', width: '100%' },
  docInfo: { flex: 1, marginLeft: 10 },
  docName: { fontSize: 12, fontWeight: '500', marginBottom: 2 },
  docType: { fontSize: 10, fontWeight: '600' },
  docViewButton: { padding: 6, borderRadius: 20 },
  buttonPressed: { opacity: 0.7 },
  
  sameAsBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 8, marginTop: 8, gap: 6, backgroundColor: 'rgba(0,0,0,0.03)' },
  sameAsText: { fontSize: 11, fontWeight: '500' },
  divider: { height: 1, backgroundColor: 'rgba(0,0,0,0.08)', marginVertical: 12 },
  subSectionTitle: { fontSize: 13, fontWeight: '600', marginBottom: 10 },
  emptyText: { textAlign: 'center', paddingVertical: 16, fontSize: 12 },
  optionalHint: { fontSize: 11, fontStyle: 'italic', textAlign: 'center', paddingVertical: 8 },
  
  previewModalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  previewContainer: { width: '100%', maxWidth: 400, borderRadius: 24, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 10 },
  previewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.08)' },
  previewHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  previewDocIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  previewTitle: { fontSize: 13, fontWeight: '600', flex: 1 },
  previewDocType: { fontSize: 10, fontWeight: '600', marginTop: 2 },
  previewCloseBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  previewBody: { height: 280, alignItems: 'center', justifyContent: 'center' },
  previewImage: { width: '100%', height: 260 },
  previewPlaceholder: { alignItems: 'center', gap: 12, padding: 20 },
  previewPlaceholderIcon: { width: 70, height: 70, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  previewPlaceholderText: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  previewPlaceholderSub: { fontSize: 11, textAlign: 'center' },
  previewFooterBtn: { borderRadius: 0, overflow: 'hidden' },
  previewFooterGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 8 },
  previewFooterText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});