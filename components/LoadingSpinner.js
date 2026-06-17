// components/LoadingSpinner.js - True Overlay Blur Loading
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, Animated, Easing, Modal } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../constants/ThemeContext';

export default function LoadingSpinner({ message = "Loading...", visible = true }) {
  const { theme, isDarkMode } = useTheme();
  const spinAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      // Spinning animation
      Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
          easing: Easing.linear,
        })
      ).start();

      // Fade in animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      // Pulse animation for logo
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
    }
  }, [visible]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (!visible) return null;

  return (
    <Modal
      transparent={true}
      animationType="fade"
      visible={visible}
      statusBarTranslucent={true}
    >
      <View style={styles.overlay}>
        {/* Transparent Blur Background - Full Screen Overlay */}
        <BlurView 
          intensity={isDarkMode ? 30 : 40} 
          tint={isDarkMode ? 'dark' : 'light'}
          style={StyleSheet.absoluteFillObject}
        />
        
        {/* Dark overlay for better contrast */}
        <View style={styles.darkOverlay} />
        
        {/* Content */}
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Spinner Container */}
          <View style={styles.spinnerContainer}>
            {/* Outer Spinning Ring */}
            <Animated.View style={[styles.outerRing, { transform: [{ rotate: spin }] }]}>
              <View style={[styles.ring, { borderTopColor: theme.primary, borderRightColor: theme.primary }]} />
            </Animated.View>
            
            {/* Inner Spinning Ring */}
            <Animated.View style={[styles.innerRing, { transform: [{ rotate: spin }] }]}>
              <View style={[styles.innerRingStyle, { borderBottomColor: theme.primary, borderLeftColor: theme.primary }]} />
            </Animated.View>
            
            {/* Center Logo with Pulse */}
            <Animated.View style={[styles.logoContainer, { transform: [{ scale: pulseAnim }] }]}>
              <Image
                source={require("../assets/logo/LoadingLogo.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </Animated.View>
          </View>
          
          {/* Loading Message */}
          <Text style={[styles.message, { color: '#fff' }]}>{message}</Text>
          
          {/* Animated Dots */}
          <View style={styles.dotsContainer}>
            <Animated.View style={[styles.dot, { backgroundColor: theme.primary }]} />
            <Animated.View style={[styles.dot, { backgroundColor: theme.primary }]} />
            <Animated.View style={[styles.dot, { backgroundColor: theme.primary }]} />
          </View>
        </Animated.View>
      </View>
    </Modal>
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
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  spinnerContainer: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outerRing: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderTopColor: '#d10000',
    borderRightColor: '#d10000',
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  innerRing: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerRingStyle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#ff4757',
    borderLeftColor: '#ff4757',
  },
  logoContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  logo: {
    width: 55,
    height: 55,
  },
  message: {
    marginTop: 25,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
    color: '#fff',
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