  // app/More.js - WITH BEAUTIFUL CUSTOM LOGOUT MODAL
  import React, { useState, useEffect, useCallback, useRef } from 'react';
  import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    TextInput,
    Image,
    StatusBar,
    Alert,
    RefreshControl,
    Modal,
    ActivityIndicator,
  } from "react-native";
  import { useRouter, useFocusEffect } from "expo-router";
  import { Ionicons } from '@expo/vector-icons';
  import { LinearGradient } from 'expo-linear-gradient';
  import AsyncStorage from "@react-native-async-storage/async-storage";
  import { useSafeAreaInsets } from 'react-native-safe-area-context';
  import Navbar from "../components/Navbar";
  import BottomNavbar from "../components/BottomNavbar";
  import { useTheme } from "../constants/ThemeContext";
  import ConnectionApi from '../services/ConnectionApi';
  import { CustomAlert } from '../components/CustomAlert';

  const { width } = Dimensions.get('window');

  // Server base URL
  const SERVER_BASE_URL = 'http://167.88.38.114:5002';

  // Cache keys
  const CACHE_KEYS = {
    USER_DATA: 'cached_more_user_data',
    STATS: 'cached_more_stats',
  };

  // Helper function to get full image URL
  const getFullImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    if (path.startsWith('/storage')) {
      return `${SERVER_BASE_URL}${path}`;
    }
    return path;
  };

  // ─── GIF Loader for Profile Photo Circle ─────────────────────────────────────
  function ProfilePhotoGifLoader() {
    return (
      <View style={styles.gifLoaderContainer}>
        <Image
          source={require('../assets/logo/LoadingSpinner.gif')}
          style={styles.gifLoader}
          resizeMode="contain"
        />
      </View>
    );
  }

  // ─── Custom Logout Modal Component (Smooth Animation) ──────────────────────────────────────────
  function CustomLogoutModal({ visible, onClose, onConfirm, theme, isDarkMode }) {
    const [isLoading, setIsLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);

    // Handle animation timing
    useEffect(() => {
      if (visible) {
        setModalVisible(true);
      } else {
        // Delay hiding to allow animation to complete
        setTimeout(() => setModalVisible(false), 200);
      }
    }, [visible]);

    const handleConfirm = async () => {
      setIsLoading(true);
      await onConfirm();
      setIsLoading(false);
    };

    return (
      <Modal
        visible={visible}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          <View 
            style={[
              styles.modalContainer, 
              { backgroundColor: theme.card },
              visible ? styles.modalEnter : styles.modalExit
            ]}
          >
            {/* Animated Icon with Scale Effect */}
            <View style={styles.modalIconWrapper}>
              <LinearGradient
                colors={['#EF4444', '#DC2626']}
                style={styles.modalIconGradient}
              >
                <Ionicons name="log-out-outline" size={32} color="#fff" />
              </LinearGradient>
            </View>

            {/* Title */}
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Logout?
            </Text>

            {/* Message */}
            <Text style={[styles.modalMessage, { color: theme.textSecondary }]}>
              You will need to login again to access your account.
            </Text>

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { borderColor: theme.border }]}
                onPress={onClose}
                activeOpacity={0.7}
                disabled={isLoading}
              >
                <Text style={[styles.cancelButtonText, { color: theme.textSecondary }]}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.modalLogoutButton]}
                onPress={handleConfirm}
                activeOpacity={0.7}
                disabled={isLoading}
              >
                <LinearGradient
                  colors={['#EF4444', '#DC2626']}
                  style={styles.modalLogoutButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="log-out-outline" size={16} color="#fff" />
                      <Text style={styles.modalLogoutButtonText}>Logout</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  export default function More() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { theme, isDarkMode } = useTheme();
    
    const [searchQuery, setSearchQuery] = useState('');
    const [user, setUser] = useState(null);
    const [notificationCount, setNotificationCount] = useState(0);
    const [stats, setStats] = useState({
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      returned: 0,
    });
    const [refreshing, setRefreshing] = useState(false);
    const [imageUrl, setImageUrl] = useState(null);
    const [imageLoadAttempt, setImageLoadAttempt] = useState(0);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    
    const imageTimeoutRef = useRef(null);
    
    const [alertConfig, setAlertConfig] = useState({
      visible: false,
      title: '',
      message: '',
      type: 'error',
    });

    // Initial load only once
    useEffect(() => {
      loadData();
      return () => {
        if (imageTimeoutRef.current) {
          clearTimeout(imageTimeoutRef.current);
        }
      };
    }, []);

    const loadData = async () => {
      await loadCachedData();
      await loadFreshData();
    };

    const loadCachedData = async () => {
      try {
        const cachedUser = await AsyncStorage.getItem(CACHE_KEYS.USER_DATA);
        if (cachedUser) {
          const parsedUser = JSON.parse(cachedUser);
          setUser(parsedUser);
          
          if (parsedUser.profile_photo_url) {
            const url = getFullImageUrl(parsedUser.profile_photo_url);
            setImageUrl(url);
            // Start a timeout to hide GIF after 5 seconds even if onLoad doesn't fire
            imageTimeoutRef.current = setTimeout(() => {
              console.log('⏰ Image load timeout - forcing hide GIF');
              setImageLoadAttempt(prev => prev + 1);
            }, 5000);
          }
        }
        
        const cachedStats = await AsyncStorage.getItem(CACHE_KEYS.STATS);
        if (cachedStats) {
          setStats(JSON.parse(cachedStats));
        }
      } catch (error) {
        console.error('Error loading cached data:', error);
      }
    };

    const loadFreshData = async () => {
      try {
        await Promise.all([
          loadUserData(), 
          loadStatsFromBackend(), 
          loadNotificationCount()
        ]);
      } catch (error) {
        console.error('Error loading fresh data:', error);
      }
    };

    const showAlert = (title, message, type = 'error') => {
      setAlertConfig({ visible: true, title, message, type });
    };

    const closeAlert = () => {
      setAlertConfig({ ...alertConfig, visible: false });
    };

    const loadUserData = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        const eid = await AsyncStorage.getItem('userEID');
        
        if (token) {
          const response = await fetch('http://167.88.38.114:5002/api/users/me', {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'X-EID': eid || '',
            },
          });
          const data = await response.json();
          
          if (data.success) {
            const userData = {
              first_name: data.data.first_name,
              last_name: data.data.last_name,
              short_name: data.data.short_name,
              mobile_number: data.data.phone,
              email: data.data.email,
              profile_photo_url: data.data.profile_photo_url,
            };
            setUser(userData);
            await AsyncStorage.setItem(CACHE_KEYS.USER_DATA, JSON.stringify(userData));
            
            if (userData.profile_photo_url) {
              const url = getFullImageUrl(userData.profile_photo_url);
              setImageUrl(url);
            }
          }
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    };

    // Force hide GIF after image loads or timeout
    const handleImageLoadEnd = () => {
      console.log('✅ Image load complete - hiding GIF');
      if (imageTimeoutRef.current) {
        clearTimeout(imageTimeoutRef.current);
      }
      setImageLoadAttempt(prev => prev + 1);
    };

    const loadStatsFromBackend = async () => {
      try {
        const result = await ConnectionApi.getMyApplications();
        if (result.success && result.data?.applications) {
          const applications = result.data.applications;
          const newStats = {
            total: applications.length,
            pending: applications.filter(app => app.status === 'pending').length,
            approved: applications.filter(app => app.status === 'approved').length,
            rejected: applications.filter(app => app.status === 'rejected').length,
            returned: applications.filter(app => app.status === 'returned').length,
          };
          
          setStats(newStats);
          await AsyncStorage.setItem(CACHE_KEYS.STATS, JSON.stringify(newStats));
        }
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    };

    const loadNotificationCount = async () => {
      try {
        const result = await ConnectionApi.getUnreadCount();
        if (result.success) {
          setNotificationCount(result.unreadCount);
        }
      } catch (error) {
        console.error('Error loading notification count:', error);
      }
    };

    const onRefresh = async () => {
      setRefreshing(true);
      // Reset image loading
      setImageLoadAttempt(prev => prev + 1);
      try {
        await loadFreshData();
      } catch (error) {
        console.error('Error refreshing:', error);
      } finally {
        setRefreshing(false);
      }
    };

    const handleLogout = async () => {
      try {
        await ConnectionApi.logout();
        await AsyncStorage.multiRemove(['userToken', 'userEID', 'userData', 'userEmail', 'userMfoId', 'userVerified']);
        router.replace("/Login");
      } catch (error) {
        showAlert('Error', 'Failed to logout. Please try again.', 'error');
        setShowLogoutModal(false);
      }
    };

    const menuSections = [
      {
        title: 'PERSONAL',
        icon: 'person-outline',
        items: [
          { id: 'Profile', title: 'My Profile', icon: 'person-outline', description: 'View and edit your profile', route: '/Profile', color: '#6366F1', gradient: ['#6366F1', '#8B5CF6'] },
          { 
            id: 'Notifications', 
            title: 'Notifications', 
            icon: 'notifications-outline', 
            description: 'Stay updated with alerts', 
            route: '/Notifications', 
            color: '#F59E0B', 
            gradient: ['#F59E0B', '#D97706'], 
            badge: notificationCount
          },
          { id: 'Settings', title: 'Settings', icon: 'settings-outline', description: 'App preferences & configuration', route: '/Settings', color: '#6B7280', gradient: ['#6B7280', '#4B5563'] },
        ]
      },
      {
        title: 'SUPPORT & LEGAL',
        icon: 'help-circle-outline',
        items: [
          { id: 'Help', title: 'Help & Support', icon: 'help-circle-outline', description: 'FAQs and customer support', route: '/Help', color: '#3B82F6', gradient: ['#3B82F6', '#2563EB'] },
          { id: 'Privacy', title: 'Privacy Policy', icon: 'document-text-outline', description: 'Read our privacy policy', route: '/Privacy', color: '#8B5CF6', gradient: ['#8B5CF6', '#7C3AED'] },
          { id: 'About', title: 'About Us', icon: 'information-circle-outline', description: 'Learn about our company', route: '/About', color: '#10B981', gradient: ['#10B981', '#059669'] },
        ]
      }
    ];

    const getFilteredSections = () => {
      if (!searchQuery.trim()) {
        return menuSections;
      }
      
      const query = searchQuery.toLowerCase().trim();
      return menuSections
        .map(section => ({
          ...section,
          items: section.items.filter(item => 
            item.title.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query)
          )
        }))
        .filter(section => section.items.length > 0);
    };

    const filteredSections = getFilteredSections();

    const handleNavigation = (route) => {
      if (route) {
        router.push(route);
      }
    };

    const renderSectionHeader = (section) => (
      <View key={section.title} style={styles.sectionHeader}>
        <LinearGradient
          colors={[theme.primary + '20', theme.primaryDark + '10']}
          style={styles.sectionIconContainer}
        >
          <Ionicons name={section.icon} size={14} color={theme.primary} />
        </LinearGradient>
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>
          {section.title}
        </Text>
        <View style={[styles.sectionLine, { backgroundColor: theme.primary + '30' }]} />
      </View>
    );

    const renderMenuItem = (item) => (
      <TouchableOpacity
        key={item.id}
        style={[styles.menuCard, { backgroundColor: theme.card, borderColor: theme.border }]}
        onPress={() => handleNavigation(item.route)}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={item.gradient}
          style={styles.menuIconContainer}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name={item.icon} size={18} color="#fff" />
        </LinearGradient>
        
        <View style={styles.menuTextContainer}>
          <View style={styles.menuTitleRow}>
            <Text style={[styles.menuTitle, { color: theme.text }]}>
              {item.title}
            </Text>
            {item.badge > 0 && (
              <View style={styles.badgeContainer}>
                <Text style={styles.badgeText}>{item.badge > 9 ? '9+' : item.badge}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.menuDescription, { color: theme.textSecondary }]}>
            {item.description}
          </Text>
        </View>
        
        <View style={styles.menuArrow}>
          <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
        </View>
      </TouchableOpacity>
    );

    const renderStatBox = (number, label, icon, color) => (
      <View
        key={label}
        style={[
          styles.statBox,
          { backgroundColor: theme.card, borderColor: theme.border }
        ]}
      >
        <View style={[styles.statIconWrap, { backgroundColor: color + '15' }]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text style={[styles.statNumber, { color: theme.text }]}>{number}</Text>
        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{label}</Text>
      </View>
    );

    const getUserInitials = () => {
      if (!user) return '?';
      const first = user.first_name?.charAt(0) || '';
      const last = user.last_name?.charAt(0) || '';
      return (first + last).toUpperCase();
    };

    // Show GIF while imageLoadAttempt is 0, after that show image or initials
    const showGif = imageLoadAttempt === 0 && imageUrl;
    const showImage = imageLoadAttempt > 0 && imageUrl;

    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={theme.primary}
          translucent={false}
        />
        <Navbar title="More" showBack={false} />

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="search-outline" size={18} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search menu..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
          }
        >
          {/* User Profile Card */}
          <LinearGradient
            colors={[theme.primary + '08', theme.primaryDark + '04']}
            style={[styles.profileCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={styles.profileAvatar}>
              {showGif ? (
                <ProfilePhotoGifLoader />
              ) : showImage ? (
                <Image 
                  source={{ uri: imageUrl }}
                  style={styles.avatarImage}
                  onLoadEnd={handleImageLoadEnd}
                  onError={handleImageLoadEnd}
                />
              ) : (
                <LinearGradient
                  colors={[theme.primary, theme.primaryDark]}
                  style={styles.avatarGradient}
                >
                  <Text style={styles.avatarText}>
                    {getUserInitials()}
                  </Text>
                </LinearGradient>
              )}
              <View style={styles.onlineDot} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: theme.text }]}>
                {user?.first_name} {user?.last_name}
              </Text>
              <Text style={[styles.profileMobile, { color: theme.textSecondary }]}>
                {user?.mobile_number}
              </Text>
              <Text style={[styles.profileEmail, { color: theme.textSecondary }]}>
                {user?.email || 'No email set'}
              </Text>
            </View>
          </LinearGradient>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            {renderStatBox(stats.total, 'Total', 'layers-outline', theme.primary)}
            {renderStatBox(stats.pending, 'Pending', 'time-outline', '#F59E0B')}
            {renderStatBox(stats.approved, 'Approved', 'checkmark-circle-outline', '#10B981')}
            {renderStatBox(stats.rejected, 'Rejected', 'close-circle-outline', '#EF4444')}
            {renderStatBox(stats.returned, 'Returned', 'return-down-back', '#8B5CF6')}
          </View>

          {/* Search Results Info */}
          {searchQuery.length > 0 && (
            <View style={styles.searchResultInfo}>
              <Text style={[styles.searchResultText, { color: theme.textSecondary }]}>
                Found {filteredSections.reduce((total, section) => total + section.items.length, 0)} results
              </Text>
            </View>
          )}

          {/* No Results Found */}
          {filteredSections.length === 0 && searchQuery.length > 0 && (
            <View style={styles.noResults}>
              <Ionicons name="search-outline" size={60} color={theme.textSecondary} />
              <Text style={[styles.noResultsText, { color: theme.textSecondary }]}>
                No results found
              </Text>
            </View>
          )}

          {/* Menu Sections */}
          {filteredSections.map(section => (
            <View key={section.title}>
              {renderSectionHeader(section)}
              <View style={styles.menuGrid}>
                {section.items.map(renderMenuItem)}
              </View>
            </View>
          ))}

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => setShowLogoutModal(true)}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#EF4444', '#DC2626']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.logoutGradient}
            >
              <Ionicons name="log-out-outline" size={20} color="#fff" />
              <Text style={styles.logoutText}>Logout</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Powered by Section */}
          <View style={styles.poweredByContainer}>
            <View style={[styles.poweredByLine, { backgroundColor: theme.border }]} />
            <View style={styles.poweredByContent}>
              <Ionicons name="rocket-outline" size={12} color={theme.textSecondary} />
              <Text style={[styles.poweredByText, { color: theme.textSecondary }]}>
                Powered by Nagad Limited
              </Text>
            </View>
            <View style={[styles.poweredByLine, { backgroundColor: theme.border }]} />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.copyright, { color: theme.textSecondary }]}>
              © 2026 Nagad MFO
            </Text>
            <Text style={[styles.version, { color: theme.textSecondary }]}>
              Version 2.0.0
            </Text>
          </View>
        </ScrollView>

        <BottomNavbar />

        {/* Custom Logout Modal */}
        <CustomLogoutModal
          visible={showLogoutModal}
          onClose={() => setShowLogoutModal(false)}
          onConfirm={handleLogout}
          theme={theme}
          isDarkMode={isDarkMode}
        />

        {/* Custom Alert for Errors */}
        <CustomAlert
          visible={alertConfig.visible}
          title={alertConfig.title}
          message={alertConfig.message}
          type={alertConfig.type}
          onClose={closeAlert}
        />
      </View>
    );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginTop: 12,
      marginBottom: 8,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 24,
      borderWidth: 1,
      gap: 8,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      padding: 0,
      margin: 0,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    profileCard: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
      padding: 14,
      borderRadius: 20,
      borderWidth: 1,
    },
    profileAvatar: {
      marginRight: 14,
      position: 'relative',
    },
    gifLoaderContainer: {
      width: 50,
      height: 50,
      borderRadius: 25,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
      backgroundColor: '#f0f0f0',
    },
    gifLoader: {
      width: 50,
      height: 50,
    },
    avatarGradient: {
      width: 50,
      height: 50,
      borderRadius: 25,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarImage: {
      width: 50,
      height: 50,
      borderRadius: 25,
    },
    avatarText: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#fff',
    },
    onlineDot: {
      position: 'absolute',
      bottom: 2,
      right: 2,
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: '#10B981',
      borderWidth: 2,
      borderColor: '#fff',
    },
    profileInfo: {
      flex: 1,
    },
    profileName: {
      fontSize: 15,
      fontWeight: '600',
      marginBottom: 2,
    },
    profileMobile: {
      fontSize: 12,
      marginBottom: 1,
    },
    profileEmail: {
      fontSize: 11,
    },
    statsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 20,
    },
    statBox: {
      flex: 1,
      minWidth: '18%',
      alignItems: 'center',
      paddingVertical: 12,
      borderRadius: 14,
      borderWidth: 1,
    },
    statIconWrap: {
      width: 36,
      height: 36,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 4,
    },
    statNumber: {
      fontSize: 20,
      fontWeight: '800',
    },
    statLabel: {
      fontSize: 10,
      fontWeight: '600',
      letterSpacing: 0.3,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 16,
      marginBottom: 10,
    },
    sectionIconContainer: {
      width: 22,
      height: 22,
      borderRadius: 6,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 8,
    },
    sectionTitle: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.8,
      marginRight: 8,
    },
    sectionLine: {
      flex: 1,
      height: 1,
    },
    menuGrid: {
      gap: 8,
    },
    menuCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 14,
      borderWidth: 1,
    },
    menuIconContainer: {
      width: 38,
      height: 38,
      borderRadius: 19,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    menuTextContainer: {
      flex: 1,
    },
    menuTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 2,
    },
    menuTitle: {
      fontSize: 14,
      fontWeight: '600',
    },
    badgeContainer: {
      backgroundColor: '#EF4444',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 10,
    },
    badgeText: {
      color: '#fff',
      fontSize: 10,
      fontWeight: '700',
    },
    menuDescription: {
      fontSize: 11,
    },
    menuArrow: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: 'rgba(0,0,0,0.03)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    searchResultInfo: {
      paddingVertical: 6,
      marginBottom: 4,
    },
    searchResultText: {
      fontSize: 11,
      fontStyle: 'italic',
    },
    noResults: {
      alignItems: 'center',
      paddingVertical: 40,
      gap: 10,
    },
    noResultsText: {
      fontSize: 16,
      fontWeight: '600',
    },
    logoutButton: {
      marginTop: 8,
      marginBottom: 16,
      borderRadius: 14,
      overflow: 'hidden',
    },
    logoutGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      gap: 10,
    },
    logoutText: {
      fontSize: 15,
      fontWeight: '600',
      color: '#fff',
    },
    poweredByContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: 12,
      gap: 10,
    },
    poweredByLine: {
      flex: 1,
      height: 1,
    },
    poweredByContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    poweredByText: {
      fontSize: 10,
      fontWeight: '500',
    },
    footer: {
      alignItems: 'center',
      paddingVertical: 16,
    },
    copyright: {
      fontSize: 10,
      textAlign: 'center',
      marginBottom: 2,
    },
    version: {
      fontSize: 9,
      textAlign: 'center',
    },
    // Custom Logout Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContainer: {
      width: width - 60,
      maxWidth: 300,
      borderRadius: 24,
      padding: 20,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
      // Add transition for smooth animation
      transition: 'all 0.2s ease-in-out',
    },
    modalEnter: {
      opacity: 1,
      transform: [{ scale: 1 }],
    },
    modalExit: {
      opacity: 0,
      transform: [{ scale: 0.95 }],
    },
    modalIconWrapper: {
      marginBottom: 12,
      // Add scale animation for icon
      transform: [{ scale: 1 }],
    },
    modalIconGradient: {
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 6,
      textAlign: 'center',
    },
    modalMessage: {
      fontSize: 13,
      textAlign: 'center',
      lineHeight: 18,
      marginBottom: 20,
      paddingHorizontal: 8,
    },
    modalButtons: {
      flexDirection: 'row',
      gap: 10,
      width: '100%',
    },
    modalButton: {
      flex: 1,
      height: 44,
      borderRadius: 12,
      overflow: 'hidden',
    },
    cancelButton: {
      borderWidth: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'transparent',
    },
    cancelButtonText: {
      fontSize: 14,
      fontWeight: '600',
    },
    modalLogoutButton: {
      overflow: 'hidden',
    },
    modalLogoutButtonGradient: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    modalLogoutButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#fff',
    },
    modalFooter: {
      fontSize: 11,
      textAlign: 'center',
    },
  });