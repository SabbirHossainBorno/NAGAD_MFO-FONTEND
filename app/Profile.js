// app/Profile.js - WAIT FOR IMAGE TO FULLY LOAD
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  StatusBar,
  Dimensions,
  Image,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Navbar from "../components/Navbar";
import BottomNavbar from "../components/BottomNavbar";
import { useTheme } from "../constants/ThemeContext";
import { useLoading } from "../constants/LoadingContext";
import ConnectionApi from '../services/ConnectionApi';
import ImagePickerModal from '../components/ImagePickerModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get("window");

// Server base URL
const SERVER_BASE_URL = 'http://167.88.38.114:5002';

// Helper function to get full image URL with cache buster
const getFullImageUrl = (path, timestamp = null) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  if (path.startsWith('/storage')) {
    const cacheBuster = timestamp ? `?t=${timestamp}` : '';
    return `${SERVER_BASE_URL}${path}${cacheBuster}`;
  }
  return path;
};

// ─── Info Row Component ───────────────────────────────────────────────────────
function InfoRow({ icon, label, value, iconColor, isDarkMode }) {
  return (
    <View style={[styles.infoRow, { borderBottomColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }]}>
      <View style={[styles.infoIconWrapper, { backgroundColor: iconColor + '15' }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.infoContent}>
        <Text style={[styles.infoLabel, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }]}>
          {label}
        </Text>
        <Text style={[styles.infoValue, { color: isDarkMode ? '#fff' : '#1a1a1a' }]}>
          {value || 'Not provided'}
        </Text>
      </View>
    </View>
  );
}

// ─── Section Header Component ─────────────────────────────────────────────────
function SectionHeader({ title, isDarkMode }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={[styles.sectionLine, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }]} />
      <Text style={[styles.sectionTitle, { color: isDarkMode ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)' }]}>
        {title}
      </Text>
      <View style={[styles.sectionLine, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }]} />
    </View>
  );
}

// ─── Main Profile Component ───────────────────────────────────────────────────
export default function Profile() {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  const { showLoading, hideLoading } = useLoading();

  const [userData, setUserData] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [tempProfilePhoto, setTempProfilePhoto] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [imageRefreshKey, setImageRefreshKey] = useState(Date.now());
  const [imageLoading, setImageLoading] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  // Hide loading when both data is loaded AND image is loaded (or no image)
  useEffect(() => {
    if (dataLoaded) {
      // If no profile photo, hide immediately
      if (!userData?.profile_photo_url) {
        hideLoading();
      }
      // Otherwise wait for imageLoading to become false
    }
  }, [dataLoaded, imageLoading, userData?.profile_photo_url]);

  const loadUserProfile = async () => {
    showLoading('Loading profile...');
    
    try {
      const currentUser = await ConnectionApi.getCurrentUser();
      if (currentUser) {
        setUserData(currentUser);
        setImageRefreshKey(Date.now());
        
        // If user has a profile photo, mark image as loading
        if (currentUser.profile_photo_url) {
          setImageLoading(true);
        }
        setDataLoaded(true);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile data');
      hideLoading();
      setDataLoaded(true);
    }
  };

  const handleImageLoad = () => {
    console.log('✅ Profile image loaded successfully');
    setImageLoading(false);
    hideLoading();
  };

  const handleImageError = () => {
    console.log('❌ Profile image failed to load');
    setImageLoading(false);
    hideLoading();
  };

  const handleSelectProfilePhoto = (base64Image) => {
    setTempProfilePhoto(base64Image);
  };

  const handleSaveProfilePhoto = async () => {
    if (!tempProfilePhoto) {
      Alert.alert('Info', 'No changes to save');
      setIsEditMode(false);
      return;
    }
    
    setIsUploading(true);
    showLoading('Updating profile photo...');
    
    try {
      const result = await ConnectionApi.updateProfilePhoto(tempProfilePhoto);
      
      if (result.success) {
        const updatedUser = { ...userData, profile_photo_url: result.data.profile_photo_url };
        setUserData(updatedUser);
        await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
        setImageRefreshKey(Date.now());
        setImageLoading(true); // Wait for new image to load
        
        Alert.alert('Success', 'Profile photo updated successfully!');
        setIsEditMode(false);
        setTempProfilePhoto(null);
      } else {
        Alert.alert('Error', result.message || 'Failed to update profile photo');
        hideLoading();
      }
    } catch (error) {
      console.error('Error updating profile photo:', error);
      Alert.alert('Error', 'Failed to update profile photo');
      hideLoading();
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setTempProfilePhoto(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getUserInitials = () => {
    if (!userData) return '?';
    const first = userData.first_name?.charAt(0) || '';
    const last = userData.last_name?.charAt(0) || '';
    return (first + last).toUpperCase();
  };

  const getStatusColor = () => {
    const status = userData?.status;
    if (status === 'ACTIVE') return '#10B981';
    return '#F59E0B';
  };

  const primaryColor = typeof theme.primary === 'string' ? theme.primary : '#c0001a';
  
  const getDisplayPhoto = () => {
    if (isEditMode && tempProfilePhoto) {
      return tempProfilePhoto;
    }
    if (userData?.profile_photo_url) {
      return getFullImageUrl(userData.profile_photo_url, imageRefreshKey);
    }
    return null;
  };

  const displayPhoto = getDisplayPhoto();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={isDarkMode ? "#000" : "#f5f0f0"} />
      <Navbar title="My Profile" showBack />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Profile Header Card */}
        <LinearGradient
          colors={isDarkMode ? ['#1a0000', '#3d0000'] : ['#c0001a', '#8b0000']}
          style={styles.profileHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <Pressable 
              onPress={() => isEditMode && setShowImagePicker(true)}
              disabled={!isEditMode}
              style={styles.avatarPressable}
            >
              {displayPhoto ? (
                <Image 
                  key={imageRefreshKey}
                  source={{ uri: displayPhoto }}
                  style={styles.avatarImage}
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarInitials}>{getUserInitials()}</Text>
                </View>
              )}
              {isEditMode && (
                <View style={styles.cameraOverlay}>
                  <Ionicons name="camera" size={20} color="#fff" />
                </View>
              )}
            </Pressable>
            
            {/* Edit/Save Buttons below avatar */}
            <View style={styles.actionButtons}>
              {!isEditMode ? (
                <Pressable onPress={() => setIsEditMode(true)} style={[styles.actionBtn, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                  <Ionicons name="create-outline" size={16} color="#fff" />
                  <Text style={styles.actionBtnText}>Edit Photo</Text>
                </Pressable>
              ) : (
                <>
                  <Pressable onPress={handleCancelEdit} style={[styles.actionBtn, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
                    <Text style={styles.actionBtnText}>Cancel</Text>
                  </Pressable>
                  <Pressable onPress={handleSaveProfilePhoto} disabled={isUploading} style={[styles.actionBtn, { backgroundColor: primaryColor }]}>
                    {isUploading ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="save-outline" size={16} color="#fff" />
                        <Text style={styles.actionBtnText}>Save</Text>
                      </>
                    )}
                  </Pressable>
                </>
              )}
            </View>
          </View>

          {/* User Info */}
          <Text style={styles.userName}>{userData?.first_name} {userData?.last_name}</Text>
          <Text style={styles.userShortName}>@{userData?.short_name || userData?.first_name}</Text>
          
          {/* Status Badge */}
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor() + '20' }]}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
            <Text style={[styles.statusText, { color: getStatusColor() }]}>{userData?.status || 'ACTIVE'}</Text>
          </View>

          {/* ID Cards */}
          <View style={styles.idCards}>
            <View style={styles.idCard}>
              <Ionicons name="card-outline" size={14} color="rgba(255,255,255,0.6)" />
              <Text style={styles.idLabel}>MFO ID</Text>
              <Text style={styles.idValue}>{userData?.mfo_id}</Text>
            </View>
            <View style={styles.idDivider} />
            <View style={styles.idCard}>
              <Ionicons name="shield-checkmark-outline" size={14} color="rgba(255,255,255,0.6)" />
              <Text style={styles.idLabel}>NGD ID</Text>
              <Text style={styles.idValue}>{userData?.ngd_id}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Personal Information */}
        <SectionHeader title="PERSONAL INFORMATION" isDarkMode={isDarkMode} />
        <View style={styles.infoSection}>
          <InfoRow 
            icon="mail-outline" 
            label="Email Address" 
            value={userData?.email} 
            iconColor={primaryColor}
            isDarkMode={isDarkMode}
          />
          <InfoRow 
            icon="call-outline" 
            label="Phone Number" 
            value={userData?.phone} 
            iconColor="#10B981"
            isDarkMode={isDarkMode}
          />
          <InfoRow 
            icon="calendar-outline" 
            label="Date of Birth" 
            value={formatDate(userData?.date_of_birth)} 
            iconColor="#F59E0B"
            isDarkMode={isDarkMode}
          />
          <InfoRow 
            icon="water-outline" 
            label="Blood Group" 
            value={userData?.blood_group || 'Unknown'} 
            iconColor="#EF4444"
            isDarkMode={isDarkMode}
          />
          <InfoRow 
            icon="call-outline" 
            label="Emergency Contact" 
            value={userData?.emergency_phone || 'Not set'} 
            iconColor="#8B5CF6"
            isDarkMode={isDarkMode}
          />
        </View>

        {/* Account Information */}
        <SectionHeader title="ACCOUNT INFORMATION" isDarkMode={isDarkMode} />
        <View style={styles.infoSection}>
          <InfoRow 
            icon="time-outline" 
            label="Member Since" 
            value={formatDate(userData?.created_at)} 
            iconColor="#F59E0B"
            isDarkMode={isDarkMode}
          />
          <InfoRow 
            icon="log-in-outline" 
            label="Last Login" 
            value={userData?.last_login ? formatDate(userData.last_login) : 'Never'} 
            iconColor="#8B5CF6"
            isDarkMode={isDarkMode}
          />
          <InfoRow 
            icon="person-outline" 
            label="Role" 
            value={userData?.role || 'MFO-T1'} 
            iconColor={primaryColor}
            isDarkMode={isDarkMode}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.version, { color: theme.textSecondary }]}>Version 2.0.0</Text>
          <Text style={[styles.copyright, { color: theme.textSecondary }]}>© 2026 Nagad MFO. All rights reserved.</Text>
        </View>
      </ScrollView>

      <BottomNavbar />
      
      {/* Image Picker Modal */}
      <ImagePickerModal
        visible={showImagePicker}
        onClose={() => setShowImagePicker(false)}
        onImageSelected={handleSelectProfilePhoto}
        isDarkMode={isDarkMode}
        primaryColor={primaryColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 100 },

  // Profile Header
  profileHeader: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 20,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarPressable: {
    position: 'relative',
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarInitials: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginTop: 4,
  },
  userShortName: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  idCards: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
  },
  idCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  idDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 12,
  },
  idLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '500',
  },
  idValue: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '700',
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
    gap: 10,
  },
  sectionLine: {
    flex: 1,
    height: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  // Info Section
  infoSection: {
    marginHorizontal: 16,
    backgroundColor: 'transparent',
    borderRadius: 16,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  infoIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
    marginTop: 8,
  },
  version: {
    fontSize: 11,
    marginBottom: 4,
  },
  copyright: {
    fontSize: 10,
  },
});