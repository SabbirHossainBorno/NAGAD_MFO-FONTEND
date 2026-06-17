// components/ImagePickerModal.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';

export default function ImagePickerModal({ visible, onClose, onImageSelected, isDarkMode, primaryColor }) {
  
  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Needed', 'Please grant gallery permission to select photos');
      return;
    }
    
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const base64Image = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      onImageSelected(base64Image);
      onClose();
    }
  };
  
  const takeFromCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Needed', 'Please grant camera permission to take photos');
      return;
    }
    
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const base64Image = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      onImageSelected(base64Image);
      onClose();
    }
  };
  
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <BlurView
        intensity={isDarkMode ? 60 : 90}
        tint={isDarkMode ? "light" : "dark"}
        style={StyleSheet.absoluteFillObject}
      />
      
      <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />
      
      <View style={styles.modalContainer}>
        <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FFFFFF' }]}>
          <View style={styles.modalHeader}>
            <LinearGradient colors={[primaryColor, primaryColor + 'CC']} style={styles.modalHeaderGradient}>
              <Ionicons name="camera" size={24} color="#fff" />
              <Text style={styles.modalTitle}>Update Profile Photo</Text>
            </LinearGradient>
          </View>
          
          <Pressable onPress={takeFromCamera} style={({ pressed }) => [
            styles.optionButton,
            pressed && styles.optionButtonPressed,
            { borderBottomColor: isDarkMode ? '#333' : '#eee' }
          ]}>
            <Ionicons name="camera-outline" size={24} color={primaryColor} />
            <Text style={[styles.optionText, { color: isDarkMode ? '#fff' : '#333' }]}>Take Photo</Text>
            <Ionicons name="chevron-forward" size={20} color={isDarkMode ? '#666' : '#999'} />
          </Pressable>
          
          <Pressable onPress={pickFromGallery} style={({ pressed }) => [
            styles.optionButton,
            pressed && styles.optionButtonPressed,
            { borderBottomColor: isDarkMode ? '#333' : '#eee' }
          ]}>
            <Ionicons name="images-outline" size={24} color={primaryColor} />
            <Text style={[styles.optionText, { color: isDarkMode ? '#fff' : '#333' }]}>Choose from Gallery</Text>
            <Ionicons name="chevron-forward" size={20} color={isDarkMode ? '#666' : '#999'} />
          </Pressable>
          
          <Pressable onPress={onClose} style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.cancelButtonPressed,
            { borderColor: isDarkMode ? '#333' : '#ddd' }
          ]}>
            <Text style={[styles.cancelText, { color: isDarkMode ? '#999' : '#666' }]}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    overflow: 'hidden',
  },
  modalHeaderGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  optionButtonPressed: {
    opacity: 0.7,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  cancelButton: {
    paddingVertical: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    marginTop: 4,
  },
  cancelButtonPressed: {
    opacity: 0.7,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
  },
});