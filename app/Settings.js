// app/Settings.js - Fixed with proper FileSystem import
import { View, Text, StyleSheet, ScrollView, Switch, Pressable, Modal, Alert, ActivityIndicator } from "react-native";
import { useState, useEffect } from "react";
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as FileSystem from 'expo-file-system/legacy'; // Use legacy import to avoid warnings
import Navbar from "../components/Navbar";
import { useTheme } from "../constants/ThemeContext";
import { useLanguage } from "../constants/LanguageContext";

export default function Settings() {
  const { themeMode, setThemePreference, theme, isDarkMode } = useTheme();
  const { language, changeLanguage, t } = useLanguage();
  const [notifications, setNotifications] = useState(true);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showClearCacheModal, setShowClearCacheModal] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [cacheInfo, setCacheInfo] = useState({ drafts: 0, size: '0 KB' });

  useEffect(() => {
    loadSettings();
    loadCacheInfo();
  }, []);

  const loadSettings = async () => {
    try {
      const savedNotifications = await AsyncStorage.getItem('notifications');
      if (savedNotifications !== null) setNotifications(JSON.parse(savedNotifications));
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const loadCacheInfo = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    // Update to check for merchant_draft_ prefix (new format)
    const draftKeys = keys.filter(key => key.startsWith('merchant_draft_') || key.startsWith('draft_'));
    
    // Calculate approximate size (rough estimate)
    let totalSize = 0;
    for (const key of draftKeys) {
      const value = await AsyncStorage.getItem(key);
      if (value) totalSize += value.length;
    }
    
    // Also check image folder size
    try {
      const draftsDir = `${FileSystem.documentDirectory}draft_images/`;
      const dirInfo = await FileSystem.getInfoAsync(draftsDir);
      if (dirInfo.exists) {
        // Add approximate size from images (this is optional)
        totalSize += 1024 * 1024; // Rough estimate 1MB for images
      }
    } catch (err) {
      console.log('Could not get image folder size:', err);
    }
    
    const sizeInKB = (totalSize / 1024).toFixed(2);
    const sizeDisplay = totalSize > 1024 * 1024 
      ? `${(totalSize / (1024 * 1024)).toFixed(2)} MB`
      : `${sizeInKB} KB`;
    
    setCacheInfo({ drafts: draftKeys.length, size: sizeDisplay });
  } catch (error) {
    console.error('Error loading cache info:', error);
    setCacheInfo({ drafts: 0, size: '0 KB' });
  }
};

  const toggleNotifications = async () => {
    const newValue = !notifications;
    setNotifications(newValue);
    await AsyncStorage.setItem('notifications', JSON.stringify(newValue));
  };

  const getLanguageName = () => {
    return language === 'en' ? 'English' : 'বাংলা';
  };

  const handleLanguageSelect = (lang) => {
    changeLanguage(lang);
    setShowLanguageModal(false);
  };

  // ============ CACHE CLEARING FUNCTIONS ============
  
  const clearAllDrafts = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    // Handle both old (draft_) and new (merchant_draft_) prefixes
    const draftKeys = keys.filter(key => key.startsWith('merchant_draft_') || key.startsWith('draft_'));
    
    if (draftKeys.length > 0) {
      await AsyncStorage.multiRemove(draftKeys);
      console.log(`✅ Cleared ${draftKeys.length} drafts`);
    }
    
    // Also clear draft list key
    await AsyncStorage.removeItem('merchant_drafts_list');
    
    return { success: true, deletedCount: draftKeys.length };
  } catch (error) {
    console.error('Error clearing drafts:', error);
    return { success: false, error: error.message };
  }
};

  const clearDraftImages = async () => {
  try {
    // Updated path to match the new draft_images directory
    const draftsDir = `${FileSystem.documentDirectory}draft_images/`;
    
    // Check if directory exists using getInfoAsync
    const dirInfo = await FileSystem.getInfoAsync(draftsDir);
    
    if (dirInfo.exists) {
      await FileSystem.deleteAsync(draftsDir, { idempotent: true });
      console.log('✅ Cleared draft images folder');
    } else {
      console.log('ℹ️ Draft images folder does not exist');
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error clearing draft images:', error);
    return { success: true, error: error.message };
  }
};

  const clearAllStorage = async () => {
    try {
      // Save essential settings before clearing
      const themePreference = await AsyncStorage.getItem('themePreference');
      const savedLanguage = await AsyncStorage.getItem('language');
      const notificationsSetting = await AsyncStorage.getItem('notifications');
      
      await AsyncStorage.clear();
      
      // Restore essential settings
      if (themePreference) await AsyncStorage.setItem('themePreference', themePreference);
      if (savedLanguage) await AsyncStorage.setItem('language', savedLanguage);
      if (notificationsSetting) await AsyncStorage.setItem('notifications', notificationsSetting);
      
      return { success: true };
    } catch (error) {
      console.error('Error clearing storage:', error);
      return { success: false, error: error.message };
    }
  };

  const handleClearCache = async () => {
    setClearing(true);
    
    try {
      // Clear drafts from AsyncStorage
      const draftResult = await clearAllDrafts();
      
      // Clear draft images from file system (don't wait for it)
      await clearDraftImages();
      
      // Update cache info after clearing
      await loadCacheInfo();
      
      if (draftResult.success) {
        Alert.alert(
          'Cache Cleared',
          `Successfully cleared ${draftResult.deletedCount} draft(s) and associated images.`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Partial Success', 'Some items could not be cleared. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to clear cache. Please try again.');
    } finally {
      setClearing(false);
      setShowClearCacheModal(false);
    }
  };

  const handleClearAllData = async () => {
    Alert.alert(
      'Clear All Data',
      'WARNING: This will delete ALL app data including drafts and settings. You will need to login again. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            setClearing(true);
            try {
              await clearAllStorage();
              await clearDraftImages();
              await loadCacheInfo();
              
              Alert.alert(
                'Data Cleared',
                'All data has been cleared. Please restart the app.',
                [{ text: 'OK' }]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
            } finally {
              setClearing(false);
              setShowClearCacheModal(false);
            }
          }
        }
      ]
    );
  };

  const handleClearCorruptedData = async () => {
    Alert.alert(
      'Clear Corrupted Data',
      'This will remove draft data that might be corrupted. Your settings will be preserved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            setClearing(true);
            try {
              await clearAllDrafts();
              await clearDraftImages();
              await loadCacheInfo();
              
              Alert.alert('Success', 'Corrupted data cleared successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear corrupted data');
            } finally {
              setClearing(false);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Navbar title="Settings" />
      
      {clearing && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.text }]}>Clearing cache...</Text>
        </View>
      )}
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Appearance Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: theme.primary + '10' }]}>
              <Ionicons name="color-palette-outline" size={20} color={theme.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Appearance</Text>
          </View>
          
          <View style={styles.themeContainer}>
            <Pressable 
              style={[
                styles.themeOption, 
                themeMode === 'system' && [styles.themeOptionActive, { borderColor: theme.primary }],
                { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }
              ]}
              onPress={() => setThemePreference('system')}
            >
              <Ionicons name="phone-portrait-outline" size={26} color={themeMode === 'system' ? theme.primary : theme.textSecondary} />
              <Text style={[styles.themeText, { color: themeMode === 'system' ? theme.primary : theme.text }]}>System</Text>
              {themeMode === 'system' && <View style={[styles.activeDot, { backgroundColor: theme.primary }]} />}
            </Pressable>
            
            <Pressable 
              style={[
                styles.themeOption, 
                themeMode === 'light' && [styles.themeOptionActive, { borderColor: theme.primary }],
                { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }
              ]}
              onPress={() => setThemePreference('light')}
            >
              <Ionicons name="sunny-outline" size={26} color={themeMode === 'light' ? theme.primary : theme.textSecondary} />
              <Text style={[styles.themeText, { color: themeMode === 'light' ? theme.primary : theme.text }]}>Light</Text>
              {themeMode === 'light' && <View style={[styles.activeDot, { backgroundColor: theme.primary }]} />}
            </Pressable>
            
            <Pressable 
              style={[
                styles.themeOption, 
                themeMode === 'dark' && [styles.themeOptionActive, { borderColor: theme.primary }],
                { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }
              ]}
              onPress={() => setThemePreference('dark')}
            >
              <Ionicons name="moon-outline" size={26} color={themeMode === 'dark' ? theme.primary : theme.textSecondary} />
              <Text style={[styles.themeText, { color: themeMode === 'dark' ? theme.primary : theme.text }]}>Dark</Text>
              {themeMode === 'dark' && <View style={[styles.activeDot, { backgroundColor: theme.primary }]} />}
            </Pressable>
          </View>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: theme.primary + '10' }]}>
              <Ionicons name="options-outline" size={20} color={theme.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Preferences</Text>
          </View>
          
          {/* Language Selection */}
          <Pressable 
            style={[styles.settingItem, { borderTopColor: isDarkMode ? '#1f1f1f' : '#f0f0f0' }]}
            onPress={() => setShowLanguageModal(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: theme.primary + '10' }]}>
                <Ionicons name="language-outline" size={20} color={theme.primary} />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Language</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>{getLanguageName()}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
          </Pressable>

          {/* Notifications */}
          <View style={[styles.settingItem, { borderTopColor: isDarkMode ? '#1f1f1f' : '#f0f0f0' }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: theme.primary + '10' }]}>
                <Ionicons name="notifications-outline" size={20} color={theme.primary} />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Push Notifications</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>Receive updates and alerts</Text>
              </View>
            </View>
            <Switch 
              value={notifications} 
              onValueChange={toggleNotifications} 
              trackColor={{ false: isDarkMode ? '#333' : '#ddd', true: theme.primary + '80' }} 
              thumbColor={notifications ? theme.primary : '#fff'}
            />
          </View>
        </View>

        {/* Data & Storage Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: theme.primary + '10' }]}>
              <Ionicons name="folder-outline" size={20} color={theme.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Data & Storage</Text>
          </View>
          
          {/* Clear Cache with info */}
          <Pressable 
            style={[styles.settingItem, { borderTopColor: isDarkMode ? '#1f1f1f' : '#f0f0f0' }]}
            onPress={() => setShowClearCacheModal(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: theme.primary + '10' }]}>
                <Ionicons name="trash-outline" size={20} color={theme.primary} />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Clear Cache</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>
                  {cacheInfo.drafts} draft(s) • {cacheInfo.size}
                </Text>
              </View>
            </View>
            <Text style={[styles.actionText, { color: theme.primary }]}>Clear</Text>
          </Pressable>
          
          {/* Clear Corrupted Data */}
          <Pressable 
            style={[styles.settingItem, { borderTopColor: isDarkMode ? '#1f1f1f' : '#f0f0f0' }]}
            onPress={handleClearCorruptedData}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#ff4444' + '10' }]}>
                <Ionicons name="warning-outline" size={20} color="#ff4444" />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Clear Corrupted Data</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>Remove problematic draft data</Text>
              </View>
            </View>
            <Text style={[styles.actionText, { color: '#ff4444' }]}>Clear</Text>
          </Pressable>
          
          {/* Clear All Data (Destructive) */}
          <Pressable 
            style={[styles.settingItem, { borderTopColor: isDarkMode ? '#1f1f1f' : '#f0f0f0' }]}
            onPress={handleClearAllData}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#ff0000' + '10' }]}>
                <Ionicons name="alert-circle-outline" size={20} color="#ff0000" />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Clear All Data</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>Reset app completely</Text>
              </View>
            </View>
            <Text style={[styles.actionText, { color: '#ff0000' }]}>Reset</Text>
          </Pressable>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: theme.primary + '10' }]}>
              <Ionicons name="information-circle-outline" size={20} color={theme.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>About</Text>
          </View>
          
          <View style={[styles.settingItem, { borderTopColor: isDarkMode ? '#1f1f1f' : '#f0f0f0' }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: theme.primary + '10' }]}>
                <Ionicons name="code-working-outline" size={20} color={theme.primary} />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Version</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>2.0.0</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Clear Cache Confirmation Modal */}
      <Modal
        visible={showClearCacheModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowClearCacheModal(false)}
      >
        <View style={styles.modalContainer}>
          <BlurView 
            intensity={isDarkMode ? 40 : 50} 
            tint={isDarkMode ? 'dark' : 'light'}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.3)' }]} />
          
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: isDarkMode ? '#2a2a2a' : '#e5e5e5' }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Clear Cache</Text>
              <Pressable onPress={() => setShowClearCacheModal(false)} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={theme.textSecondary} />
              </Pressable>
            </View>
            
            <View style={styles.modalBody}>
              <View style={[styles.cacheInfoBox, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }]}>
                <View style={styles.cacheInfoRow}>
                  <Text style={[styles.cacheInfoLabel, { color: theme.textSecondary }]}>Drafts:</Text>
                  <Text style={[styles.cacheInfoValue, { color: theme.text }]}>{cacheInfo.drafts}</Text>
                </View>
                <View style={styles.cacheInfoRow}>
                  <Text style={[styles.cacheInfoLabel, { color: theme.textSecondary }]}>Size:</Text>
                  <Text style={[styles.cacheInfoValue, { color: theme.text }]}>{cacheInfo.size}</Text>
                </View>
              </View>
              
              <Text style={[styles.modalMessage, { color: theme.textSecondary }]}>
                This will clear all draft applications and their associated images. Your settings and login info will be preserved.
              </Text>
              
              <View style={styles.modalButtons}>
                <Pressable 
                  style={[styles.modalButton, styles.cancelButton, { borderColor: theme.border }]}
                  onPress={() => setShowClearCacheModal(false)}
                >
                  <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancel</Text>
                </Pressable>
                <Pressable 
                  style={[styles.modalButton, styles.clearButton, { backgroundColor: theme.primary }]}
                  onPress={handleClearCache}
                >
                  <Text style={styles.clearButtonText}>Clear Cache</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalContainer}>
          <BlurView 
            intensity={isDarkMode ? 40 : 50} 
            tint={isDarkMode ? 'dark' : 'light'}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.3)' }]} />
          
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: isDarkMode ? '#2a2a2a' : '#e5e5e5' }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Select Language</Text>
              <Pressable onPress={() => setShowLanguageModal(false)} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={theme.textSecondary} />
              </Pressable>
            </View>
            
            <Pressable 
              style={[
                styles.modalOption, 
                language === 'en' && [styles.modalOptionActive, { backgroundColor: theme.primary + '10' }]
              ]}
              onPress={() => handleLanguageSelect('en')}
            >
              <Text style={[styles.modalOptionText, { color: language === 'en' ? theme.primary : theme.text }]}>
                English
              </Text>
              {language === 'en' && <Ionicons name="checkmark-circle" size={22} color={theme.primary} />}
            </Pressable>
            
            <Pressable 
              style={[
                styles.modalOption, 
                language === 'bn' && [styles.modalOptionActive, { backgroundColor: theme.primary + '10' }],
                { borderBottomWidth: 0 }
              ]}
              onPress={() => handleLanguageSelect('bn')}
            >
              <Text style={[styles.modalOptionText, { color: language === 'bn' ? theme.primary : theme.text }]}>
                বাংলা
              </Text>
              {language === 'bn' && <Ionicons name="checkmark-circle" size={22} color={theme.primary} />}
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  
  // Loading Overlay
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  
  // Sections
  section: {
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  sectionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Theme Options
  themeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    position: 'relative',
  },
  themeOptionActive: {
    borderWidth: 1,
  },
  themeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  activeDot: {
    position: 'absolute',
    top: 8,
    right: 12,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  
  // Setting Items
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 0.5,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingValue: {
    fontSize: 12,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  
  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    width: '85%',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 0.5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  cacheInfoBox: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cacheInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cacheInfoLabel: {
    fontSize: 14,
  },
  cacheInfoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalMessage: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 24,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  clearButton: {},
  clearButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: 'transparent',
  },
  modalOptionActive: {},
  modalOptionText: {
    fontSize: 16,
    fontWeight: '500',
  },
});