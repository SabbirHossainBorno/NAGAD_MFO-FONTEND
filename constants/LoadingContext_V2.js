// constants/LoadingContext.js - Full Updated Code
import React, { createContext, useContext, useState, useRef } from 'react';
import { View, StyleSheet, Modal, Animated, Text, Image } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from './ThemeContext';

const LoadingContext = createContext();

export function useLoading() {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within LoadingProvider');
  }
  return context;
}

export function LoadingProvider({ children }) {
  const { theme, isDarkMode } = useTheme();
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('Loading...');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const showLoading = (msg = 'Loading...') => {
    setMessage(msg);
    setVisible(true);
    
    // Start fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Start pulse animation for text
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const hideLoading = () => {
    setVisible(false);
    fadeAnim.setValue(0);
    pulseAnim.setValue(1);
  };

  return (
    <LoadingContext.Provider value={{ showLoading, hideLoading, isLoading: visible }}>
      {children}
      
      {/* Global Loading Overlay */}
      <Modal
        transparent={true}
        animationType="fade"
        visible={visible}
        statusBarTranslucent={true}
      >
        <View style={styles.overlay}>
          <BlurView 
            intensity={isDarkMode ? 30 : 40} 
            tint={isDarkMode ? 'dark' : 'light'}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={[styles.darkOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.3)' }]} />
          
          <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
            {/* Loading GIF */}
            <Image
              source={require("../assets/logo/LoadingSpinner.gif")}
              style={styles.loadingGif}
              resizeMode="contain"
            />
            
            {/* Loading Message */}
            <Animated.Text style={[styles.message, { color: '#fff', transform: [{ scale: pulseAnim }] }]}>
              {message}
            </Animated.Text>
            
            {/* Animated Dots */}
            <View style={styles.dotsContainer}>
              <View style={[styles.dot, { backgroundColor: theme.primary }]} />
              <View style={[styles.dot, { backgroundColor: theme.primary }]} />
              <View style={[styles.dot, { backgroundColor: theme.primary }]} />
            </View>
          </Animated.View>
        </View>
      </Modal>
    </LoadingContext.Provider>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  darkOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  loadingGif: {
    width: 100,
    height: 100,
  },
  message: {
    marginTop: 20,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    opacity: 0.8,
  },
});