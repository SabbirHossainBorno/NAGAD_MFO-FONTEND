// app/AddMerchant.js - With Step Completion Validation
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Pressable,
  Alert, Modal, Animated, KeyboardAvoidingView, 
  Platform, 
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Navbar from '../components/Navbar';
import BottomNavbar from '../components/BottomNavbar';
import { useTheme } from '../constants/ThemeContext';
import FaceMatch from '../components/FaceMatch';
import { useLoading } from '../constants/LoadingContext';
import CustomDatePicker from '../components/CustomDatePicker';
import ConnectionApi from '../services/ConnectionApi';
import { DraftService } from '../services/DraftService';

// Import modular components
import PreValidationStep from '../components/AddMerchant/PreValidation/PreValidationStep';
import Step1_AccountInfo from '../components/AddMerchant/MainSteps/Step1_AccountInfo';
import Step2_RegisteredAddress from '../components/AddMerchant/MainSteps/Step2_RegisteredAddress';
import Step3_BusinessAddress from '../components/AddMerchant/MainSteps/Step3_BusinessAddress';
import Step4_BankInfo from '../components/AddMerchant/MainSteps/Step4_BankInfo';
import Step5_IntroducerInfo from '../components/AddMerchant/MainSteps/Step5_IntroducerInfo';
import Step6_NomineeInfo from '../components/AddMerchant/MainSteps/Step6_NomineeInfo';
import Step7_PersonalInfo from '../components/AddMerchant/MainSteps/Step7_PersonalInfo';
import Step8_PresentAddress from '../components/AddMerchant/MainSteps/Step8_PresentAddress';
import Step9_PermanentAddress from '../components/AddMerchant/MainSteps/Step9_PermanentAddress';
import Step10_Identification from '../components/AddMerchant/MainSteps/Step10_Identification';
import Step11_Documents from '../components/AddMerchant/MainSteps/Step11_Documents';
import Step12_MerchantConfig from '../components/AddMerchant/MainSteps/Step12_MerchantConfig';
import Step13_Summary from '../components/AddMerchant/MainSteps/Step13_Summary';


import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AddMerchant() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { theme, isDarkMode } = useTheme();
  const { showLoading, hideLoading } = useLoading();
  
  console.log('========================================');
  console.log('🚀 AddMerchant Component Mounted');
  console.log('   Params:', params);
  console.log('========================================');
  
  // Refs for auto-scroll
  const stepsScrollRef = useRef(null);
  const mainScrollViewRef = useRef(null); // Add this new ref
  
  // Application ID from local storage
  const [applicationId, setApplicationId] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // ============ STEP SAVE STATUS ============
  const [stepSavedStatus, setStepSavedStatus] = useState({});
  
  // Save Indicator State
  const [lastSavedTime, setLastSavedTime] = useState(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [isSummaryValid, setIsSummaryValid] = useState(false);

  
  
  // Helper function to safely get color string from theme
  const getColor = (colorValue) => {
    if (!colorValue) return '#000000';
    if (typeof colorValue === 'string') return colorValue;
    if (typeof colorValue === 'object') {
      return colorValue.default || colorValue.light || colorValue.dark || '#000000';
    }
    return '#000000';
  };

  
  
  // Get color values
  const primaryColor = getColor(theme.primary);
  const primaryDarkColor = getColor(theme.primaryDark);
  const backgroundColor = getColor(theme.background);
  const textColor = getColor(theme.text);
  const textSecondaryColor = getColor(theme.textSecondary);
  const borderColor = getColor(theme.border);
  const inputBgColor = getColor(theme.inputBg);
  const cardColor = getColor(theme.card);
  const backgroundSecondaryColor = getColor(theme.backgroundSecondary);
  
  // Step Management
  const [currentMainStep, setCurrentMainStep] = useState(1);
  const [isPreValidationComplete, setIsPreValidationComplete] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  
  // Validation Flags
  const [isWalletValid, setIsWalletValid] = useState(false);
  const [enteredNid, setEnteredNid] = useState('');
  const [nidFrontImage, setNidFrontImage] = useState(null);
  const [nidBackImage, setNidBackImage] = useState(null);
  const [isNidValid, setIsNidValid] = useState(false);
  const [isFaceMatchDone, setIsFaceMatchDone] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [isProfilePhotoTaken, setIsProfilePhotoTaken] = useState(false);
  
  // UI State
  const [showFaceMatch, setShowFaceMatch] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerField, setDatePickerField] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [dropdownTarget, setDropdownTarget] = useState('');
  const [uploadingDoc, setUploadingDoc] = useState(false);
  
  // Bank Accounts List
  const [bankAccounts, setBankAccounts] = useState([]);
  const [currentBankAccount, setCurrentBankAccount] = useState({
    bankName: '', bankDistrict: '', branchName: '', routingNo: '', accountNo: '', accountName: ''
  });
  
  // Nominees List
  const [nominees, setNominees] = useState([]);
  const [currentNominee, setCurrentNominee] = useState({
    name: '', address: '', relation: '', percentage: ''
  });
  
  // Documents List
  const [selectedDocType, setSelectedDocType] = useState('');
  const [uploadedDocs, setUploadedDocs] = useState([]);
  
  // Form Data
  const [formData, setFormData] = useState({
    merchantTransactionName: '', merchantDisplayNameEn: '', merchantDisplayNameBn: '',
    organizationType: '', tradeLicenseNo: '', tradeLicenseIssuer: '', tradeLicenseExpiryDate: '',
    organizationTin: '', vatRegistrationNo: '', businessTypeDetails: '',
    registeredAddress: '', registeredDivision: '', registeredDistrict: '', registeredThana: '', registeredPostCode: '',
    sameAsRegisteredAddress: false,
    officeAddress: '', officeDivision: '', officeDistrict: '', officeThana: '', officePostCode: '',
    applicantName: '', applicantNameBn: '', relationship: '', relationshipOther: '',
    fatherName: '', fatherNameBn: '', motherName: '', motherNameBn: '', spouseName: '', spouseNameBn: '',
    nationality: '', gender: '', occupation: '',
    emergencyContact: '', emergencyMno: '', email: '', incomeSource: '', incomeSourceOther: '', residentStatus: '',
    presentAddress: '', presentDivision: '', presentDistrict: '', presentThana: '', presentPostCode: '',
    sameAsPresentAddress: false,
    permanentAddress: '', permanentDivision: '', permanentDistrict: '', permanentThana: '', permanentPostCode: '',
    idType: '', idNumber: '', idValidityDate: '', tinNumber: '',
    merchantType: '', merchantAggregator: '', merchantCategory: '',
    introducerName: '', introducerAccountNo: '', introducerAgencyName: '',
    walletNumber: '', dateOfBirth: '', nidNumber: '', mno: '',
    nidFrontImage: null, nidBackImage: null, faceImages: [], profilePhoto: null,
    merchantBusinessCategory: '', categoryCode: '', shopName: '', selectedPaymentServices: [], selectedSettlements: [], showBankSettlement: false,
    settlementRate: '', settlementPeriod: '', settlementRange: '', settlementHour: '', settlementMinute: '', autoSettlementBank: '',
    showAutoSettlement: false
  });
  
  const updateForm = (key, value) => {
    console.log(`📝 Updating form field: ${key} =`, value);
    setFormData(prev => ({ ...prev, [key]: value }));
  };
  
  // Document Functions
  const updateDocType = (docId, docType) => {
    setUploadedDocs(prev => prev.map(doc => doc.id === docId ? { ...doc, type: docType } : doc));
  };
  
  const removeDocument = (docId) => {
    setUploadedDocs(prev => prev.filter(doc => doc.id !== docId));
  };
  
  const showGenericDropdown = (options, targetFieldOrCallback) => {
    if (typeof targetFieldOrCallback === 'function') {
      setDropdownOptions(options);
      setDropdownTarget('__callback__');
      window._dropdownCallback = targetFieldOrCallback;
      setSearchQuery('');
      setShowDropdown(true);
    } else {
      setDropdownOptions(options);
      setDropdownTarget(targetFieldOrCallback);
      setSearchQuery('');
      setShowDropdown(true);
    }
  };
  
  // ============ SAVE INDICATOR FUNCTIONS ============
  
  const formatSaveTime = (date) => {
    if (!date) return '';
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${hours}:${minutes} | ${day}-${month}-${year}`;
  };
  
  const updateStepSaveStatus = (stepNumber) => {
    console.log(`💾 Updating step ${stepNumber} save status`);
    setStepSavedStatus(prev => ({
      ...prev,
      [stepNumber]: true
    }));
  };
  
  // ============ STEP COMPLETION VALIDATION ============
  
// Function to check if a step has all required fields filled
const checkStepCompletion = (stepNumber, currentFormData, currentBankAccounts, currentNominees, currentUploadedDocs) => {
  console.log(`🔍 Checking completion for step ${stepNumber}`);
  
  switch(stepNumber) {
    case 1: // Account Information
      return !!(
        currentFormData.merchantTransactionName?.trim() &&
        currentFormData.merchantDisplayNameEn?.trim() &&
        currentFormData.organizationType?.trim() &&
        currentFormData.businessTypeDetails?.trim()
      );
      
    case 2: // Registered Address
      return !!(
        currentFormData.registeredAddress?.trim() &&
        currentFormData.registeredDivision?.trim() &&
        currentFormData.registeredDistrict?.trim() &&
        currentFormData.registeredThana?.trim() &&
        currentFormData.registeredPostCode?.trim()
      );
      
    case 3: // Business Address
      return !!(
        currentFormData.officeAddress?.trim() &&
        currentFormData.officeDivision?.trim() &&
        currentFormData.officeDistrict?.trim() &&
        currentFormData.officeThana?.trim() &&
        currentFormData.officePostCode?.trim()
      );
      
    case 4: // Bank Info
      return currentBankAccounts.length > 0;
      
    case 5: // Introducer Info (Optional - ONLY green if data entered)
      // Check if user has entered ANY introducer data
      return !!(
        currentFormData.introducerName?.trim() ||
        currentFormData.introducerAccountNo?.trim() ||
        currentFormData.introducerAgencyName?.trim()
      );
      
    case 6: // Nominee Info (Optional - ONLY green if nominees added)
      return currentNominees.length > 0;
      
    case 7: // Personal Information
      return !!(
        currentFormData.applicantName?.trim() &&
        currentFormData.relationship?.trim() &&
        currentFormData.fatherName?.trim() &&
        currentFormData.motherName?.trim() &&
        currentFormData.nationality?.trim() &&
        currentFormData.dateOfBirth?.trim() &&
        currentFormData.gender?.trim() &&
        currentFormData.occupation?.trim() &&
        currentFormData.emergencyContact?.trim() &&
        currentFormData.emergencyMno?.trim() &&
        currentFormData.email?.trim() &&
        currentFormData.incomeSource?.trim() &&
        currentFormData.residentStatus?.trim()
      );
      
    case 8: // Present Address
      return !!(
        currentFormData.presentAddress?.trim() &&
        currentFormData.presentDivision?.trim() &&
        currentFormData.presentDistrict?.trim() &&
        currentFormData.presentThana?.trim() &&
        currentFormData.presentPostCode?.trim()
      );
      
    case 9: // Permanent Address
      if (currentFormData.sameAsPresentAddress) {
        return true;
      }
      return !!(
        currentFormData.permanentAddress?.trim() &&
        currentFormData.permanentDivision?.trim() &&
        currentFormData.permanentDistrict?.trim() &&
        currentFormData.permanentThana?.trim() &&
        currentFormData.permanentPostCode?.trim()
      );
      
    case 10: // Identification
      return !!(
        currentFormData.idType?.trim() &&
        currentFormData.idNumber?.trim()
      );
      
    case 11: // Documents
      return currentUploadedDocs.length > 0;
      
    case 12: // Merchant Config
      return !!(
        currentFormData.merchantCategory?.trim() &&
        currentFormData.merchantType?.trim()
      );
      
    case 13: // Summary - ONLY green if ALL previous steps (1-12) are complete
      // Check all previous steps
      const isStep1Complete = !!(
        currentFormData.merchantTransactionName?.trim() &&
        currentFormData.merchantDisplayNameEn?.trim() &&
        currentFormData.organizationType?.trim() &&
        currentFormData.businessTypeDetails?.trim()
      );
      
      const isStep2Complete = !!(
        currentFormData.registeredAddress?.trim() &&
        currentFormData.registeredDivision?.trim() &&
        currentFormData.registeredDistrict?.trim() &&
        currentFormData.registeredThana?.trim() &&
        currentFormData.registeredPostCode?.trim()
      );
      
      const isStep3Complete = !!(
        currentFormData.officeAddress?.trim() &&
        currentFormData.officeDivision?.trim() &&
        currentFormData.officeDistrict?.trim() &&
        currentFormData.officeThana?.trim() &&
        currentFormData.officePostCode?.trim()
      );
      
      const isStep4Complete = currentBankAccounts.length > 0;
      
      const isStep5Complete = !!(
        currentFormData.introducerName?.trim() ||
        currentFormData.introducerAccountNo?.trim() ||
        currentFormData.introducerAgencyName?.trim()
      );
      
      const isStep6Complete = currentNominees.length > 0;
      
      const isStep7Complete = !!(
        currentFormData.applicantName?.trim() &&
        currentFormData.relationship?.trim() &&
        currentFormData.fatherName?.trim() &&
        currentFormData.motherName?.trim() &&
        currentFormData.nationality?.trim() &&
        currentFormData.dateOfBirth?.trim() &&
        currentFormData.gender?.trim() &&
        currentFormData.occupation?.trim() &&
        currentFormData.emergencyContact?.trim() &&
        currentFormData.emergencyMno?.trim() &&
        currentFormData.email?.trim() &&
        currentFormData.incomeSource?.trim() &&
        currentFormData.residentStatus?.trim()
      );
      
      const isStep8Complete = !!(
        currentFormData.presentAddress?.trim() &&
        currentFormData.presentDivision?.trim() &&
        currentFormData.presentDistrict?.trim() &&
        currentFormData.presentThana?.trim() &&
        currentFormData.presentPostCode?.trim()
      );
      
      let isStep9Complete = true;
      if (!currentFormData.sameAsPresentAddress) {
        isStep9Complete = !!(
          currentFormData.permanentAddress?.trim() &&
          currentFormData.permanentDivision?.trim() &&
          currentFormData.permanentDistrict?.trim() &&
          currentFormData.permanentThana?.trim() &&
          currentFormData.permanentPostCode?.trim()
        );
      }
      
      const isStep10Complete = !!(
        currentFormData.idType?.trim() &&
        currentFormData.idNumber?.trim()
      );
      
      const isStep11Complete = currentUploadedDocs.length > 0;
      
      const isStep12Complete = !!(
        currentFormData.merchantCategory?.trim() &&
        currentFormData.merchantType?.trim()
      );
      
      // Summary is complete ONLY if ALL steps 1-12 are complete
      return (
        isStep1Complete && isStep2Complete && isStep3Complete &&
        isStep4Complete && isStep5Complete && isStep6Complete &&
        isStep7Complete && isStep8Complete && isStep9Complete &&
        isStep10Complete && isStep11Complete && isStep12Complete
      );
      
    default:
      return false;
  }
};

  // State for step completion status
  const [stepCompletionStatus, setStepCompletionStatus] = useState({});

  // Update step completion status whenever form data changes
  useEffect(() => {
    if (!isPreValidationComplete) return;
    
    console.log('🔄 Updating step completion status based on form data...');
    const newCompletionStatus = {};
    
    for (let i = 1; i <= mainSteps.length; i++) {
      newCompletionStatus[i] = checkStepCompletion(i, formData, bankAccounts, nominees, uploadedDocs);
    }
    
    setStepCompletionStatus(newCompletionStatus);
    console.log('✅ Step completion status updated:', newCompletionStatus);
  }, [formData, bankAccounts, nominees, uploadedDocs, isPreValidationComplete]);
  
  useEffect(() => {
    if (isPreValidationComplete && mainScrollViewRef.current) {
      // Small delay to ensure content is rendered
      setTimeout(() => {
        mainScrollViewRef.current?.scrollTo({ y: 0, animated: false });
        console.log(`📜 Scrolled to top for step ${currentMainStep}`);
      }, 100);
    }
  }, [currentMainStep, isPreValidationComplete]);

// ============ DRAFT SAVE FUNCTION ============
  
const saveCurrentDraft = async () => {
  console.log('========================================');
  console.log('💾 SAVE CURRENT DRAFT CALLED');
  console.log('   applicationId:', applicationId);
  console.log('   currentMainStep:', currentMainStep);
  console.log('   isPreValidationComplete:', isPreValidationComplete);
  console.log('========================================');
  
  if (!applicationId) {
    console.log('❌ No draft ID available');
    return false;
  }
  
  // ============ GET LATEST IMAGES FROM STATE ============
  const latestProfilePhoto = profilePhoto;
  const latestNidFront = nidFrontImage;
  const latestNidBack = nidBackImage;
  
  console.log('📸 CURRENT IMAGE STATE:');
  console.log(`   profilePhoto exists: ${!!latestProfilePhoto}`);
  console.log(`   profilePhoto length: ${latestProfilePhoto?.length || 0}`);
  console.log(`   nidFrontImage exists: ${!!latestNidFront}`);
  console.log(`   nidBackImage exists: ${!!latestNidBack}`);
  
  // ============ CREATE UPDATED FORM DATA WITH ALL IMAGES ============
  const updatedFormData = {
    ...formData,
    nidFrontImage: latestNidFront,
    nidBackImage: latestNidBack,
    profilePhoto: latestProfilePhoto,  // ← CRITICAL: Include profilePhoto!
  };
  
  // ============ FILTER BANK ACCOUNTS ============
  const validBankAccounts = (bankAccounts || []).filter(account => {
    const hasBankName = account.bankName && account.bankName.trim() !== '';
    const hasAccountNo = account.accountNo && account.accountNo.trim() !== '';
    return hasBankName && hasAccountNo;
  });
  
  // ============ FILTER NOMINEES ============
  const validNominees = (nominees || []).filter(nominee => {
    return nominee.name && nominee.name.trim() !== '';
  });
  
  console.log('📊 Bank Accounts - Original:', bankAccounts.length, 'Valid:', validBankAccounts.length);
  console.log('📊 Nominees - Original:', nominees.length, 'Valid:', validNominees.length);
  
  try {
    // ============ BUILD PREVALIDATION DATA WITH ALL IMAGES ============
    const preValidationData = {
      isWalletValid,
      isNidValid,
      isProfilePhotoTaken,
      isFaceMatchDone,
      isPreValidationComplete,
      walletNumber: formData.walletNumber || '',
      mno: formData.mno || '',
      enteredNid: enteredNid || '',
      nidNumber: formData.nidNumber || '',
      dateOfBirth: formData.dateOfBirth || '',
      nidFrontImage: latestNidFront,
      nidBackImage: latestNidBack,
      profilePhoto: latestProfilePhoto,  // ← CRITICAL: Include profilePhoto!
      faceImages: formData.faceImages || [],
      faceMatchPercentage: formData.faceMatchPercentage || 0,
      merchantDisplayNameEn: formData.merchantDisplayNameEn || '',
      applicantName: formData.applicantName || '',
    };
    
    console.log('📦 SAVING WITH IMAGES:');
    console.log(`   preValidationData.profilePhoto exists: ${!!preValidationData.profilePhoto}`);
    console.log(`   preValidationData.nidFrontImage exists: ${!!preValidationData.nidFrontImage}`);
    console.log(`   preValidationData.nidBackImage exists: ${!!preValidationData.nidBackImage}`);
    
    // ============ USE updatedFormData (with images) NOT formData ============
    const saved = await DraftService.saveDraft(
      applicationId,
      updatedFormData,      // ← USE THIS! It has all images
      preValidationData,
      currentMainStep,
      validBankAccounts,
      validNominees,
      uploadedDocs,
      stepSavedStatus
    );
    
    if (saved) {
      console.log('✅ Draft saved successfully');
      updateStepSaveStatus(currentMainStep);
      const now = new Date();
      setLastSavedTime(now);
      
      setShowSaveSuccess(true);
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.delay(2400),
        Animated.timing(fadeAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]).start(() => setShowSaveSuccess(false));
      
      // Update local state
      setBankAccounts(validBankAccounts);
      setNominees(validNominees);
      setFormData(updatedFormData);  // ← Update formData with images
      
      return true;
    }
    console.log('❌ Draft save returned false');
    return false;
  } catch (error) {
    console.error('❌ Error saving draft:', error);
    return false;
  }
};
  
  // ============ INITIALIZATION ============
  
  useEffect(() => {
    initializeApplication();
  }, []);
  
const initializeApplication = async () => {
  const draftId = params.draftId;
  console.log('========================================');
  console.log('🏗️ INITIALIZING APPLICATION');
  console.log('   Draft ID from params:', draftId);
  console.log('========================================');
  
  showLoading('Loading...');
  
  try {
    if (draftId) {
      console.log('📥 Loading existing draft...');
      const draft = await DraftService.loadDraft(draftId);
      
      if (draft) {
        console.log('✅ Draft loaded successfully');
        
        // Restore form data (includes images)
        if (draft.formData) {
          console.log('📋 Restoring form data...');
          setFormData(draft.formData);  // ← Directly set the entire formData
          
          // ============ RESTORE IMAGES FROM formData ============
          if (draft.formData.profilePhoto) {
            setProfilePhoto(draft.formData.profilePhoto);
            console.log('✅ Restored profilePhoto, length:', draft.formData.profilePhoto.length);
          }
          if (draft.formData.nidFrontImage) {
            setNidFrontImage(draft.formData.nidFrontImage);
            console.log('✅ Restored nidFrontImage');
          }
          if (draft.formData.nidBackImage) {
            setNidBackImage(draft.formData.nidBackImage);
            console.log('✅ Restored nidBackImage');
          }
        }
        
        // Restore pre-validation flags
        if (draft.preValidationData) {
          console.log('✅ Restoring pre-validation data...');
          if (draft.preValidationData.isWalletValid !== undefined) setIsWalletValid(draft.preValidationData.isWalletValid);
          if (draft.preValidationData.isNidValid !== undefined) setIsNidValid(draft.preValidationData.isNidValid);
          if (draft.preValidationData.isProfilePhotoTaken !== undefined) setIsProfilePhotoTaken(draft.preValidationData.isProfilePhotoTaken);
          if (draft.preValidationData.isFaceMatchDone !== undefined) setIsFaceMatchDone(draft.preValidationData.isFaceMatchDone);
          if (draft.preValidationData.isPreValidationComplete !== undefined) {
            setIsPreValidationComplete(draft.preValidationData.isPreValidationComplete);
          }
          if (draft.preValidationData.enteredNid) setEnteredNid(draft.preValidationData.enteredNid);
        }
        
        if (draft.bankAccounts) setBankAccounts(draft.bankAccounts);
        if (draft.nominees) setNominees(draft.nominees);
        if (draft.uploadedDocs) setUploadedDocs(draft.uploadedDocs);
        if (draft.currentStep) setCurrentMainStep(draft.currentStep);
        if (draft.stepSavedStatus) setStepSavedStatus(draft.stepSavedStatus);
        
        setApplicationId(draft.id);
        
        console.log('📊 FINAL RESTORED STATE:');
        console.log('   profilePhoto exists:', !!profilePhoto);
        console.log('   nidFrontImage exists:', !!nidFrontImage);
        console.log('   nidBackImage exists:', !!nidBackImage);
      } else {
        console.log('❌ Failed to load draft');
        Alert.alert('Error', 'Failed to load draft. Please try again.');
        router.back();
        return;
      }
    } else {
      console.log('📝 New application');
      const localDraftId = `DRAFT_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      setApplicationId(localDraftId);
      setIsPreValidationComplete(false);
      setCurrentMainStep(1);
    }
  } catch (error) {
    console.error('❌ Initialization error:', error);
    Alert.alert('Error', 'Failed to initialize application');
    router.back();
  } finally {
    hideLoading();
    setIsInitializing(false);
  }
};
  
  // ============ PRE-VALIDATION COMPLETE ============
  
  const handlePreValidationComplete = async () => {
    console.log('✅ PRE-VALIDATION COMPLETED');
    setIsPreValidationComplete(true);
    await saveCurrentDraft();
  };
  
  // ============ IMAGE UPLOAD FUNCTIONS ============
  
  const uploadNidFrontToBackend = async () => `local://nid_front_${Date.now()}.jpg`;
  const uploadNidBackToBackend = async () => `local://nid_back_${Date.now()}.jpg`;
  const uploadProfilePhotoToBackend = async () => `local://profile_${Date.now()}.jpg`;
  
  const handleFaceMatchComplete = (images) => {
    updateForm('faceImages', images);
    setIsFaceMatchDone(true);
    setShowFaceMatch(false);
    Alert.alert('Success', 'Face verification completed successfully!');
  };
  
  // ============ SUBMIT FUNCTIONS ============
  
  const handleFinalSubmit = () => {
    setShowConfirmModal(true);
  };

  const handleValidationChange = (isValid) => {
    console.log(`📊 Summary validation status changed: ${isValid ? 'VALID' : 'INVALID'}`);
    setIsSummaryValid(isValid);
  };
  
const confirmSubmit = async () => {
  console.log('========================================');
  console.log('🚀 FINAL SUBMISSION - SAVING TO BACKEND');
  console.log(`   Draft ID: ${applicationId}`);
  console.log('========================================');
  
  showLoading('Submitting merchant application...');
  
  try {
    const draft = await DraftService.loadDraft(applicationId);
    
    if (!draft) {
      throw new Error('No draft found in local storage');
    }
    
    // ============ FILTER BANK ACCOUNTS ============
    const rawBankAccounts = draft.bankAccounts || [];
    
    console.log('🔍 RAW BANK ACCOUNTS FROM DRAFT:');
    rawBankAccounts.forEach((acc, idx) => {
      console.log(`   Account ${idx + 1}:`, {
        bankName: acc.bankName,
        accountNo: acc.accountNo,
      });
    });
    
    // Filter out empty bank accounts
    const validSubmitBankAccounts = rawBankAccounts.filter(account => {
      const hasBankName = account.bankName && account.bankName.trim() !== '';
      const hasAccountNo = account.accountNo && account.accountNo.trim() !== '';
      return hasBankName && hasAccountNo;
    });
    
    // Filter nominees
    const validSubmitNominees = (draft.nominees || []).filter(nominee => {
      return nominee.name && nominee.name.trim() !== '';
    });
    
    console.log('📊 Bank Accounts Summary:');
    console.log(`   Original: ${rawBankAccounts.length}`);
    console.log(`   Valid: ${validSubmitBankAccounts.length}`);
    
    if (validSubmitBankAccounts.length === 0) {
      console.error('❌ NO VALID BANK ACCOUNTS FOUND!');
      hideLoading();
      Alert.alert('Error', 'Please add at least one valid bank account with Bank Name and Account Number.');
      return;
    }
    
    // ============ MAP FIELD NAMES (camelCase -> snake_case) ============
    const mappedBankAccounts = validSubmitBankAccounts.map(account => ({
      bank_name: account.bankName || '',
      bank_district: account.bankDistrict || '',
      branch_name: account.branchName || '',
      routing_no: account.routingNo || '',
      account_no: account.accountNo || '',
      account_name: account.accountName || '',
    }));
    
    console.log('📤 MAPPED BANK ACCOUNTS FOR BACKEND:');
    mappedBankAccounts.forEach((acc, idx) => {
      console.log(`   Account ${idx + 1}: bank_name=${acc.bank_name}, account_no=${acc.account_no}`);
    });
    
    // Map nominees
    const mappedNominees = validSubmitNominees.map(nominee => ({
      name: nominee.name || '',
      address: nominee.address || '',
      relation: nominee.relation || '',
      percentage: nominee.percentage || '',
    }));
    
    // Prepare complete submission data
    const currentFormData = draft.formData || formData;
    const currentPreValidation = draft.preValidationData || {};
    
    const submitData = {
      // ============ INCLUDE IMAGE DATA (without printing base64) ============
      nidFrontImage: currentPreValidation.nidFrontImage || null,
      nidBackImage: currentPreValidation.nidBackImage || null,
      profilePhoto: currentPreValidation.profilePhoto || null,
      
      // Pre-validation
      walletNumber: currentFormData.walletNumber || '',
      mno: currentFormData.mno || '',
      nidNumber: currentFormData.nidNumber || '',
      dateOfBirth: currentFormData.dateOfBirth || '',
      faceMatchPercentage: currentFormData.faceMatchPercentage || 98.45,
      
      // Account Information
      merchantTransactionName: currentFormData.merchantTransactionName || '',
      merchantDisplayNameEn: currentFormData.merchantDisplayNameEn || '',
      merchantDisplayNameBn: currentFormData.merchantDisplayNameBn || '',
      organizationType: currentFormData.organizationType || '',
      tradeLicenseNo: currentFormData.tradeLicenseNo || '',
      tradeLicenseIssuer: currentFormData.tradeLicenseIssuer || '',
      tradeLicenseExpiryDate: currentFormData.tradeLicenseExpiryDate || null,
      organizationTin: currentFormData.organizationTin || '',
      vatRegistrationNo: currentFormData.vatRegistrationNo || '',
      businessTypeDetails: currentFormData.businessTypeDetails || '',
      
      // Addresses
      registeredAddress: currentFormData.registeredAddress || '',
      registeredDivision: currentFormData.registeredDivision || '',
      registeredDistrict: currentFormData.registeredDistrict || '',
      registeredThana: currentFormData.registeredThana || '',
      registeredPostCode: currentFormData.registeredPostCode || '',
      sameAsRegisteredAddress: currentFormData.sameAsRegisteredAddress || false,
      officeAddress: currentFormData.officeAddress || '',
      officeDivision: currentFormData.officeDivision || '',
      officeDistrict: currentFormData.officeDistrict || '',
      officeThana: currentFormData.officeThana || '',
      officePostCode: currentFormData.officePostCode || '',
      
      // Personal Information
      applicantName: currentFormData.applicantName || '',
      applicantNameBn: currentFormData.applicantNameBn || '',
      relationship: currentFormData.relationship || '',
      relationshipOther: currentFormData.relationshipOther || '',
      fatherName: currentFormData.fatherName || '',
      fatherNameBn: currentFormData.fatherNameBn || '',
      motherName: currentFormData.motherName || '',
      motherNameBn: currentFormData.motherNameBn || '',
      spouseName: currentFormData.spouseName || '',
      spouseNameBn: currentFormData.spouseNameBn || '',
      nationality: currentFormData.nationality || '',
      gender: currentFormData.gender || '',
      occupation: currentFormData.occupation || '',
      emergencyContact: currentFormData.emergencyContact || '',
      emergencyMno: currentFormData.emergencyMno || '',
      email: currentFormData.email || '',
      incomeSource: currentFormData.incomeSource || '',
      incomeSourceOther: currentFormData.incomeSourceOther || '',
      residentStatus: currentFormData.residentStatus || '',
      
      // Present/Permanent Address
      presentAddress: currentFormData.presentAddress || '',
      presentDivision: currentFormData.presentDivision || '',
      presentDistrict: currentFormData.presentDistrict || '',
      presentThana: currentFormData.presentThana || '',
      presentPostCode: currentFormData.presentPostCode || '',
      sameAsPresentAddress: currentFormData.sameAsPresentAddress || false,
      permanentAddress: currentFormData.permanentAddress || '',
      permanentDivision: currentFormData.permanentDivision || '',
      permanentDistrict: currentFormData.permanentDistrict || '',
      permanentThana: currentFormData.permanentThana || '',
      permanentPostCode: currentFormData.permanentPostCode || '',
      
      // Identification
      idType: currentFormData.idType || '',
      idNumber: currentFormData.idNumber || '',
      idValidityDate: currentFormData.idValidityDate || null,
      tinNumber: currentFormData.tinNumber || '',
      
      // Introducer
      introducerName: currentFormData.introducerName || '',
      introducerAccountNo: currentFormData.introducerAccountNo || '',
      introducerAgencyName: currentFormData.introducerAgencyName || '',
      
      // Merchant Config
      merchantType: currentFormData.merchantType || '',
      merchantAggregator: currentFormData.merchantAggregator || '',
      merchantCategory: currentFormData.merchantCategory || '',
      merchantBusinessCategory: currentFormData.merchantBusinessCategory || '',
      categoryCode: currentFormData.categoryCode || '',
      shopName: currentFormData.shopName || '',
      selectedPaymentServices: currentFormData.selectedPaymentServices || [],
      selectedSettlements: currentFormData.selectedSettlements || [],
      showBankSettlement: currentFormData.showBankSettlement || false,
      showAutoSettlement: currentFormData.showAutoSettlement || false,
      
      // Settlement
      settlementRate: currentFormData.settlementRate || '',
      settlementPeriod: currentFormData.settlementPeriod || '',
      settlementRange: currentFormData.settlementRange || '',
      settlementHour: currentFormData.settlementHour || '',
      settlementMinute: currentFormData.settlementMinute || '',
      autoSettlementBank: currentFormData.autoSettlementBank || '',
      
      // ============ USE MAPPED ARRAYS (snake_case) ============
      bankAccounts: mappedBankAccounts,
      nominees: mappedNominees,
      uploadedDocs: draft.uploadedDocs || uploadedDocs
    };
    
    // Log full application data in JSON format (without base64)
    console.log('\n📦 FULL APPLICATION DATA (JSON Format):');
    console.log(JSON.stringify({
      ...submitData,
      // Ensure images are shown as placeholder
      nidFrontImage: currentPreValidation.nidFrontImage ? '✅ Present' : '❌ Missing',
      nidBackImage: currentPreValidation.nidBackImage ? '✅ Present' : '❌ Missing',
      profilePhoto: currentPreValidation.profilePhoto ? '✅ Present' : '❌ Missing',
    }, null, 2));
    
    console.log('\n📸 Image data status:');
    console.log(`   nidFrontImage: ${currentPreValidation.nidFrontImage ? '✅ Present' : '❌ MISSING!'}`);
    console.log(`   nidBackImage: ${currentPreValidation.nidBackImage ? '✅ Present' : '❌ MISSING!'}`);
    console.log(`   profilePhoto: ${currentPreValidation.profilePhoto ? '✅ Present' : '❌ MISSING!'}`);
    
    // ============ ALWAYS CREATE A NEW BACKEND APPLICATION ============
    console.log('\n📝 Creating NEW backend application...');
    const createResult = await ConnectionApi.createDraft(true); // Force new application
    
    if (!createResult.success) {
      throw new Error('Failed to create backend application');
    }
    
    const backendAppId = createResult.data.application_id;
    console.log('📝 NEW backend application created:', backendAppId);
    console.log('   This is a brand new application with unique ID');
    
    // Create a clean copy for actual submission (with real base64 images)
    const actualSubmitData = {
      ...submitData,
      nidFrontImage: currentPreValidation.nidFrontImage,
      nidBackImage: currentPreValidation.nidBackImage,
      profilePhoto: currentPreValidation.profilePhoto,
    };
    
    // Submit the data to backend
    const result = await ConnectionApi.submitApplication(backendAppId, actualSubmitData);
    
    hideLoading();
    
    // ============ HANDLE SUBMISSION RESPONSE ============
    if (result.success) {
      console.log('\n✅ Application submitted successfully!');
      console.log(`   Application ID: ${backendAppId}`);
      console.log(`   Business Name: ${submitData.merchantDisplayNameEn}`);
      console.log(`   Submission Date: ${new Date().toLocaleString()}`);
      
      // Delete the local draft after successful submission
      await DraftService.deleteDraft(applicationId);
      
      Alert.alert(
        'Success', 
        `Merchant application submitted successfully!\n\nApplication ID: ${backendAppId}`,
        [{ text: 'OK', onPress: () => router.replace('/MerchantList') }]
      );
    } else {
      // ============ CHECK FOR SPECIFIC ERROR CODES ============
      console.error('❌ Submission failed:', result);
      
      // Error Code 736: Notification Insertion Failed
      if (result.errorCode === 736) {
        console.error('   Error Type: Notification Insertion Failed');
        Alert.alert(
          'Server Error',
          'Unable to create notification. Please try again later.\n\nError Code: 736',
          [{ text: 'OK' }]
        );
      } 
      // Error Code 735: File Saving Failed
      else if (result.errorCode === 735) {
        console.error('   Error Type: File Saving Failed');
        Alert.alert(
          'Storage Error',
          'Failed to save documents. Please check your storage and try again.\n\nError Code: 735',
          [{ text: 'OK' }]
        );
      }
      // Other errors
      else {
        Alert.alert('Error', result.message || 'Failed to submit application. Please try again.');
      }
    }
  } catch (error) {
    console.error('❌ Submission error:', error);
    hideLoading();
    
    // Check if error has response data with errorCode
    if (error.response && error.response.data) {
      const errorData = error.response.data;
      if (errorData.errorCode === 736) {
        Alert.alert(
          'Server Error',
          'Unable to create notification. Please try again later.\n\nError Code: 736',
          [{ text: 'OK' }]
        );
      } else if (errorData.errorCode === 735) {
        Alert.alert(
          'Storage Error',
          'Failed to save documents. Please check your storage and try again.\n\nError Code: 735',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Error', errorData.message || 'Failed to submit application');
      }
    } else {
      Alert.alert('Error', error.message || 'Failed to submit application. Please check your connection.');
    }
  }
};
  
  // ============ NAVIGATION FUNCTIONS ============
  
  const scrollToActiveStep = (stepId) => {
    setTimeout(() => {
      if (stepsScrollRef.current) {
        const stepIndex = stepId - 1;
        const stepWidth = 55;
        const screenWidth = 350;
        const offset = (stepIndex * stepWidth) - (screenWidth / 2) + (stepWidth / 2);
        stepsScrollRef.current.scrollTo({ x: Math.max(0, offset), animated: true });
      }
    }, 200);
  };
  
  useEffect(() => {
    if (isPreValidationComplete) {
      console.log('🔄 Step changed to:', currentMainStep);
      scrollToActiveStep(currentMainStep);
    }
  }, [currentMainStep, isPreValidationComplete]);
  
  const handleStepChange = (stepId) => {
    console.log('👆 Manual step change to:', stepId);
    setCurrentMainStep(stepId);
    setTimeout(() => scrollToActiveStep(stepId), 100);
  };
  
  const saveDraftAndNext = async () => {
  console.log('💾 Save & Next button clicked');
  const saved = await saveCurrentDraft();
  
  if (saved && currentMainStep < mainSteps.length) {
    const newStep = currentMainStep + 1;
    setCurrentMainStep(newStep);
    setTimeout(() => {
      scrollToActiveStep(newStep);
      // Scroll to top of content
      mainScrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, 100);
  }
};
  
  const prevMainStep = () => {
  if (currentMainStep > 1) {
    const newStep = currentMainStep - 1;
    setCurrentMainStep(newStep);
    setTimeout(() => {
      scrollToActiveStep(newStep);
      // Scroll to top of content
      mainScrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, 100);
  }
};
  
  // ============ RENDER MODALS ============
  
  const renderConfirmModal = () => (
  <Modal 
    visible={showConfirmModal} 
    transparent={true} 
    animationType="fade" 
    onRequestClose={() => setShowConfirmModal(false)}
    statusBarTranslucent={true}
  >
    {/* Full screen BlurView as background */}
<BlurView 
  intensity={isDarkMode ? 60 : 90}
  tint={isDarkMode ? "light" : "dark"}
  style={StyleSheet.absoluteFillObject}
/>
    
    {/* Pressable to close modal when tapping outside */}
    <Pressable 
      style={StyleSheet.absoluteFillObject} 
      onPress={() => setShowConfirmModal(false)} 
    />
    
    {/* Modal Content Container - Centered */}
    <View style={styles.confirmModalOverlay}>
      <View style={[styles.confirmModalInner, { backgroundColor: cardColor }]}>
        {/* Icon */}
        <View style={[styles.confirmModalIcon, { backgroundColor: primaryColor + '15' }]}>
          <Ionicons name="alert-circle-outline" size={50} color={primaryColor} />
        </View>
        
        {/* Title */}
        <Text style={[styles.confirmModalTitle, { color: textColor }]}>Confirm Submission</Text>
        
        {/* Message */}
        <Text style={[styles.confirmModalMessage, { color: textSecondaryColor }]}>
          Are you sure you want to submit this merchant application?
        </Text>
        
        {/* Buttons */}
        <View style={styles.confirmModalButtons}>
          {/* Cancel Button */}
          <Pressable 
            onPress={() => setShowConfirmModal(false)} 
            style={({ pressed }) => [
              styles.confirmCancelBtn,
              { borderColor: borderColor },
              pressed && styles.buttonPressed
            ]}
          >
            <Text style={[styles.confirmCancelBtnText, { color: textColor }]}>Cancel</Text>
          </Pressable>
          
          {/* Submit Button */}
          <Pressable 
            onPress={() => { 
              setShowConfirmModal(false); 
              confirmSubmit(); 
            }} 
            style={({ pressed }) => [
              styles.confirmSubmitBtn,
              pressed && styles.buttonPressed
            ]}
          >
            <LinearGradient 
              colors={[primaryColor, primaryDarkColor]} 
              style={styles.confirmSubmitGradient}
              start={{ x: 0, y: 0 }} 
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="send" size={16} color="#fff" />
              <Text style={styles.confirmSubmitBtnText}>Submit</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);
  
  const renderDropdownModal = () => {
  const filteredOptions = dropdownOptions.filter(opt => opt?.toLowerCase?.()?.includes((searchQuery || '').toLowerCase()));
  const getCurrentSelectedValue = () => {
    if (dropdownTarget?.startsWith('docType_')) {
      const docId = dropdownTarget.split('_')[1];
      const doc = uploadedDocs.find(d => d.id === docId);
      return doc?.type || '';
    } else if (dropdownTarget === 'documentType') {
      return selectedDocType;
    }
    return formData[dropdownTarget] || '';
  };
  
  return (
    <Modal 
      visible={showDropdown} 
      transparent={true} 
      animationType="fade" 
      onRequestClose={() => setShowDropdown(false)}
      statusBarTranslucent={true}
    >
      {/* Full screen blur background - same as confirm modal */}
      <BlurView 
        intensity={isDarkMode ? 60 : 90}
        tint={isDarkMode ? "light" : "dark"}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Pressable to close modal when tapping outside */}
      <Pressable 
        style={StyleSheet.absoluteFillObject} 
        onPress={() => { setSearchQuery(''); setShowDropdown(false); }} 
      />
      
      {/* Modal Content - Centered */}
      <View style={styles.dropdownModalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: cardColor }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Select Option</Text>
            <Pressable onPress={() => setShowDropdown(false)} style={styles.modalCloseButton}>
              <Ionicons name="close" size={24} color={textSecondaryColor} />
            </Pressable>
          </View>
          <View style={[styles.searchWrapper, { borderColor, backgroundColor: inputBgColor }]}>
            <Ionicons name="search" size={20} color={textSecondaryColor} />
            <TextInput 
              style={[styles.searchInput, { color: textColor }]} 
              placeholder="Search..." 
              placeholderTextColor={textSecondaryColor} 
              value={searchQuery} 
              onChangeText={setSearchQuery} 
              autoCapitalize="none" 
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color={textSecondaryColor} />
              </Pressable>
            )}
          </View>
          <ScrollView style={styles.modalOptionsList}>
            {filteredOptions.length === 0 ? (
              <View style={styles.noResultsContainer}>
                <Ionicons name="search-outline" size={40} color={textSecondaryColor} />
                <Text style={[styles.noResultsText, { color: textSecondaryColor }]}>No options found</Text>
              </View>
            ) : (
              filteredOptions.map((opt, index) => {
                const isSelected = opt === getCurrentSelectedValue();
                return (
                  <Pressable 
                    key={index} 
                    style={[
                      styles.modalOption, 
                      { borderBottomColor: borderColor }, 
                      isSelected && { backgroundColor: primaryColor + '15' }
                    ]} 
                    onPress={() => {
                      if (dropdownTarget === '__callback__') {
                        window._dropdownCallback?.(opt);
                        window._dropdownCallback = null;
                      } else if (dropdownTarget?.startsWith('docType_')) {
                        updateDocType(dropdownTarget.split('_')[1], opt);
                      } else if (dropdownTarget === 'documentType') {
                        setSelectedDocType(opt);
                      } else {
                        updateForm(dropdownTarget, opt);
                      }
                      setSearchQuery('');
                      setShowDropdown(false);
                    }}
                  >
                    <Text style={[styles.modalOptionText, { color: isSelected ? primaryColor : textColor }]}>{opt}</Text>
                    {isSelected && <Ionicons name="checkmark-circle" size={20} color={primaryColor} />}
                  </Pressable>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
  
  // ============ STEP COMPONENT ============
  
  const mainSteps = [
    { id: 1, title: 'Account', component: Step1_AccountInfo },
    { id: 2, title: 'Reg Addr', component: Step2_RegisteredAddress },
    { id: 3, title: 'Bus Addr', component: Step3_BusinessAddress },
    { id: 4, title: 'Bank', component: Step4_BankInfo },
    { id: 5, title: 'Introducer', component: Step5_IntroducerInfo },
    { id: 6, title: 'Nominee', component: Step6_NomineeInfo },
    { id: 7, title: 'Personal', component: Step7_PersonalInfo },
    { id: 8, title: 'Present', component: Step8_PresentAddress },
    { id: 9, title: 'Permanent', component: Step9_PermanentAddress },
    { id: 10, title: 'ID', component: Step10_Identification },
    { id: 11, title: 'Docs', component: Step11_Documents },
    { id: 12, title: 'Config', component: Step12_MerchantConfig },
    { id: 13, title: 'Summary', component: Step13_Summary }
  ];
  
  const CurrentStepComponent = mainSteps[currentMainStep - 1]?.component;
  const isLastStep = currentMainStep === mainSteps.length;
  
  const mainStepProps = {
    formData, updateForm, bankAccounts, setBankAccounts, currentBankAccount, setCurrentBankAccount,
    nominees, setNominees, currentNominee, setCurrentNominee, selectedDocType, setSelectedDocType,
    uploadedDocs, setUploadedDocs, uploadingDoc, setUploadingDoc, showGenericDropdown,
    removeDocument, updateDocType, setDatePickerField, setShowDatePicker,
    primaryColor, primaryDarkColor, textColor, textSecondaryColor, borderColor, inputBgColor,
    cardColor, backgroundSecondaryColor, isDarkMode,
    profilePhoto, applicationId,
  };
  
  const preValidationProps = {
    formData, updateForm, isWalletValid, setIsWalletValid, isNidValid, setIsNidValid,
    isProfilePhotoTaken, setIsProfilePhotoTaken, isFaceMatchDone, setIsFaceMatchDone,
    nidFrontImage, setNidFrontImage, nidBackImage, setNidBackImage,
    enteredNid, setEnteredNid, profilePhoto, setProfilePhoto,
    setShowFaceMatch, showGenericDropdown, setDatePickerField, setShowDatePicker,
    uploadNidFrontToBackend, uploadNidBackToBackend, uploadProfilePhotoToBackend,
    onComplete: handlePreValidationComplete,
    primaryColor, primaryDarkColor, textColor, textSecondaryColor, borderColor, inputBgColor, isDarkMode,
  };
  
  if (showFaceMatch) {
    return <FaceMatch onComplete={handleFaceMatchComplete} onClose={() => setShowFaceMatch(false)} />;
  }
  
  if (!isPreValidationComplete) {
  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Navbar title="New Merchant" showBack />
      <View style={{ flex: 1 }}><PreValidationStep {...preValidationProps} /></View>
      <BottomNavbar />
      <CustomDatePicker 
  visible={showDatePicker} 
  onClose={() => setShowDatePicker(false)} 
  onDateSelect={(date) => { 
    updateForm(datePickerField, date); 
    setShowDatePicker(false); 
  }} 
  theme={theme} 
  isDarkMode={isDarkMode}
  minAge={18}
  title="Select Date of Birth"
/>

      {renderDropdownModal()}
    </View>
  );
}
  
  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Navbar title="Merchant Application" showBack />
      
      <View style={[styles.progressContainer, { backgroundColor: borderColor }]}>
        <LinearGradient colors={[primaryColor, primaryDarkColor]} style={[styles.progressFill, { width: `${(currentMainStep / mainSteps.length) * 100}%` }]} />
      </View>
      
      <View style={[styles.stepsWrapper, { backgroundColor: cardColor, borderBottomColor: borderColor }]}>
        <ScrollView 
          ref={stepsScrollRef} 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.stepsScrollContent}
        >
          {mainSteps.map((step) => {
            const isCompleted = stepCompletionStatus[step.id];
            const isCurrent = currentMainStep === step.id;
            
            return (
              <Pressable key={step.id} style={styles.stepIndicator} onPress={() => handleStepChange(step.id)}>
                <View style={styles.stepCircleWrapper}>
                  <LinearGradient
                    colors={isCompleted ? ['#10B981', '#059669'] : (currentMainStep >= step.id ? [primaryColor, primaryDarkColor] : [borderColor, borderColor])}
                    style={styles.stepCircle}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    {isCompleted ? (
                      <Ionicons name="checkmark" size={16} color="#fff" />
                    ) : (
                      <Text style={styles.stepNumber}>{step.id}</Text>
                    )}
                  </LinearGradient>
                </View>
                <Text style={[
                  styles.stepLabel, 
                  { color: isCurrent ? primaryColor : (isCompleted ? '#10B981' : textSecondaryColor) }
                ]}>
                  {step.title}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Save Status Bar */}
        {lastSavedTime && (
          <View style={[styles.saveStatusRow, { borderTopColor: borderColor }]}>
            <View style={styles.saveStatusLeft}>
              {showSaveSuccess ? (
                <Ionicons name="checkmark-circle" size={14} color="#10B981" />
              ) : (
                <Ionicons name="save-outline" size={12} color="#10B981" />
              )}
              <Text style={[styles.saveStatusLabel, { color: textSecondaryColor }]}>
                {showSaveSuccess ? 'Saved successfully' : 'Last saved'}
              </Text>
            </View>
            <View style={styles.saveStatusRight}>
              <Ionicons name="time-outline" size={11} color="#10B981" />
              <Text style={styles.saveStatusTime}>
                {formatSaveTime(lastSavedTime)}
              </Text>
            </View>
          </View>
        )}
      </View>
      
      <KeyboardAvoidingView 
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  style={{ flex: 1 }}
  keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
>
  <ScrollView 
    ref={mainScrollViewRef}  // Add this line
    showsVerticalScrollIndicator={false} 
    keyboardShouldPersistTaps="handled"
    keyboardDismissMode="interactive"
    contentContainerStyle={styles.scrollContentContainer}
  >
    <View style={styles.content}>
      {currentMainStep === 13 ? (
        <Step13_Summary 
          {...mainStepProps}
          onValidationChange={handleValidationChange}
          onGoToStep={(stepNumber) => {
  console.log(`🔍 Navigating to step ${stepNumber} from summary`);
  setCurrentMainStep(stepNumber);
  setTimeout(() => {
    scrollToActiveStep(stepNumber);
    // Scroll to top of content
    mainScrollViewRef.current?.scrollTo({ y: 0, animated: false });
  }, 100);
}}
        />
      ) : (
        <CurrentStepComponent {...mainStepProps} />
      )}
    </View>
  </ScrollView>
</KeyboardAvoidingView>
      
      <View style={[styles.navigationButtons, { backgroundColor: cardColor, borderTopColor: borderColor }]}>
        <Pressable onPress={() => router.back()} style={({ pressed }) => [styles.cancelBtn, { borderColor }, pressed && styles.buttonPressed]}>
          <Ionicons name="close-outline" size={18} color={textSecondaryColor} />
          <Text style={[styles.cancelBtnText, { color: textSecondaryColor }]}>Cancel</Text>
        </Pressable>
        {currentMainStep > 1 && (
          <Pressable onPress={prevMainStep} style={({ pressed }) => [styles.backBtn, { backgroundColor: backgroundSecondaryColor }, pressed && styles.buttonPressed]}>
            <Ionicons name="chevron-back" size={18} color={textColor} />
            <Text style={[styles.backBtnText, { color: textColor }]}>Back</Text>
          </Pressable>
        )}
        <Pressable 
          onPress={isLastStep ? handleFinalSubmit : saveDraftAndNext}
          disabled={isLastStep && !isSummaryValid}
          style={({ pressed }) => [
            styles.saveNextWrapper,
            isLastStep && !isSummaryValid && { opacity: 0.6 }
          ]}
        >
          <LinearGradient 
            colors={isLastStep && !isSummaryValid ? ['#cccccc', '#bbbbbb'] : [primaryColor, primaryDarkColor]} 
            style={styles.saveNextBtn} 
            start={{ x: 0, y: 0 }} 
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="save-outline" size={16} color="#fff" />
            <Text style={styles.saveNextBtnText}>
              {isLastStep ? 'Submit' : 'Save & Next'}
            </Text>
            <Ionicons name={isLastStep ? "checkmark-outline" : "arrow-forward"} size={16} color="#fff" />
          </LinearGradient>
        </Pressable>
      </View>
      
      <BottomNavbar />
      {renderConfirmModal()}
      {renderDropdownModal()}
      <CustomDatePicker visible={showDatePicker} onClose={() => setShowDatePicker(false)} onDateSelect={(date) => { updateForm(datePickerField, date); setShowDatePicker(false); }} theme={theme} isDarkMode={isDarkMode} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContentContainer: {
  flexGrow: 1,
  paddingBottom: 40,  // Increased from 20 for more space
},
  content: { 
    paddingHorizontal: 20, 
    paddingTop: 16, 
    paddingBottom: 80 
  },
  
  progressContainer: { height: 4 },
  progressFill: { height: '100%' },
  
  stepsWrapper: { 
    borderBottomWidth: 1,
  },
  stepsScrollContent: { 
    paddingHorizontal: 12, 
    paddingVertical: 12,
  },
  stepIndicator: { 
    alignItems: 'center', 
    marginHorizontal: 6, 
    minWidth: 55, 
    position: 'relative' 
  },
  stepCircleWrapper: { 
    position: 'relative', 
    width: 34, 
    height: 34 
  },
  stepCircle: { 
    width: 34, 
    height: 34, 
    borderRadius: 17, 
    justifyContent: 'center', 
    alignItems: 'center', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 1 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 2, 
    elevation: 1 
  },
  stepNumber: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: '#fff' 
  },
  stepLabel: { 
    fontSize: 9, 
    marginTop: 6, 
    fontWeight: '500', 
    textAlign: 'center' 
  },
  modalContentWrapper: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  paddingHorizontal: 20,
},
  
  // Save Status Bar
  saveStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 2,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  saveStatusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  saveStatusLabel: {
    fontSize: 9,
    fontWeight: '500',
  },
  saveStatusRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  saveStatusTime: {
    fontSize: 9,
    fontWeight: '500',
    color: '#10B981',
  },
  
  // Navigation Buttons
  navigationButtons: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    gap: 8, 
    borderTopWidth: 1 
  },
  cancelBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 10, 
    paddingHorizontal: 10, 
    borderRadius: 10, 
    borderWidth: 1, 
    gap: 6, 
    minWidth: 80 
  },
  cancelBtnText: { 
    fontSize: 14, 
    fontWeight: '600' 
  },
  backBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 10, 
    paddingHorizontal: 10, 
    borderRadius: 10, 
    gap: 6, 
    minWidth: 80 
  },
  backBtnText: { 
    fontSize: 14, 
    fontWeight: '600' 
  },
  saveNextWrapper: { 
    flex: 1 
  },
  saveNextBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 10, 
    borderRadius: 10, 
    gap: 8, 
    minWidth: 130 
  },
  saveNextBtnText: { 
    color: '#fff', 
    fontSize: 14, 
    fontWeight: '700' 
  },
  dropdownModalOverlay: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  paddingHorizontal: 20,
},
  
  // Modal Styles
  //blurOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalContent: { 
    borderRadius: 24, 
    padding: 20, 
    width: '85%', 
    maxHeight: '75%', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 10 }, 
    shadowOpacity: 0.25, 
    shadowRadius: 20, 
    elevation: 10 
  },
  modalHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 16, 
    paddingBottom: 8, 
    borderBottomWidth: 1, 
    borderBottomColor: '#e0e0e0' 
  },
  modalCloseButton: { padding: 4 },
  modalTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center', flex: 1 },
  searchWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderRadius: 12, 
    paddingHorizontal: 12, 
    marginBottom: 16, 
    height: 48 
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 0 },
  modalOptionsList: { maxHeight: 400 },
  noResultsContainer: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  noResultsText: { fontSize: 14 },
  modalOption: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingVertical: 14, 
    paddingHorizontal: 18, 
    borderBottomWidth: 0.5 
  },
  modalOptionText: { fontSize: 15, flex: 1 },
  
  
    confirmModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  confirmModalInner: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  confirmModalIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  confirmModalTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  confirmModalMessage: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 20,
  },
  confirmModalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  confirmCancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  confirmCancelBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  confirmSubmitBtn: {
    flex: 1.2,
    borderRadius: 14,
    overflow: 'hidden',
    // Remove shadow that uses primaryColor, or use a static color
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  confirmSubmitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  confirmSubmitBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  buttonPressedSubmit: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});