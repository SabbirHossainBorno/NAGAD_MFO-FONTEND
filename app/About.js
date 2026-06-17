// app/About.js - NEXT-GEN PREMIUM MODERN DESIGN
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Dimensions,
  Pressable,
  Linking,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Navbar from "../components/Navbar";
import BottomNavbar from "../components/BottomNavbar";
import { useTheme } from "../constants/ThemeContext";

const { width } = Dimensions.get('window');

const FEATURES = [
  { icon: 'rocket-outline', title: 'Fast Processing', desc: 'Quick application review', color: '#F59E0B' },
  { icon: 'shield-checkmark-outline', title: 'Secure Platform', desc: 'Bank-level security', color: '#10B981' },
  { icon: 'people-outline', title: '24/7 Support', desc: 'Dedicated support team', color: '#3B82F6' },
  { icon: 'document-text-outline', title: 'Paperless', desc: 'Digital process', color: '#8B5CF6' },
];

const TEAM = [
  { name: 'Md. Tanvir Ahmed', role: 'CEO & Founder', initial: 'TA', color: '#10B981' },
  { name: 'Farhana Islam', role: 'CTO', initial: 'FI', color: '#3B82F6' },
  { name: 'Rakib Hasan', role: 'Head of Operations', initial: 'RH', color: '#F59E0B' },
];

const SOCIAL_LINKS = [
  { icon: 'logo-facebook', name: 'Facebook', url: 'https://facebook.com/nagad', color: '#1877F2' },
  { icon: 'logo-linkedin', name: 'LinkedIn', url: 'https://linkedin.com/company/nagad', color: '#0077B5' },
  { icon: 'logo-instagram', name: 'Instagram', url: 'https://instagram.com/nagad', color: '#E4405F' },
];

export default function About() {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  
  // Advanced staggered animations setup
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(translateYAnim, { toValue: 0, damping: 20, stiffness: 90, useNativeDriver: true }),
    ]).start();
  }, []);

  const openLink = (url) => Linking.openURL(url);

  // Structural dynamic background cards based on mode
  const surfaceColor = isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)';
  const borderSurfaceColor = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)';

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primary} />
      <Navbar title="About Us" showBack />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        
        {/* Modernist Asymmetrical Hero Canvas */}
        <View style={styles.heroCanvas}>
          <LinearGradient
            colors={[theme.primary, theme.primaryDark || '#D946EF']}
            style={styles.heroShape}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <Animated.View style={[styles.heroTextFrame, { opacity: fadeAnim, transform: [{ translateY: translateYAnim }] }]}>
            <Text style={styles.heroTitleMain}>Nagad MFO</Text>
            <Text style={styles.heroSubtitleSub}>Field Officer Ecosystem</Text>
            <View style={styles.pillBadge}>
              <Text style={styles.pillBadgeText}>v2.0.0 Stable</Text>
            </View>
          </Animated.View>
          
          {/* Floating Organic Icon Accent */}
          <View style={[styles.floatingOrb, { backgroundColor: isDarkMode ? '#1F2937' : '#FFFFFF' }]}>
            <LinearGradient colors={['#F59E0B', '#EF4444']} style={styles.orbGradient}>
              <Ionicons name="flash" size={28} color="#fff" />
            </LinearGradient>
          </View>
        </View>

        {/* Editorial Vision Statement Block */}
        <Animated.View style={[styles.visionSection, { opacity: fadeAnim }]}>
          <Text style={[styles.visionLabel, { color: theme.primary }]}>THE VISION</Text>
          <Text style={[styles.visionStatement, { color: theme.text }]}>
            Empowering ecosystem builders with rapid automation, enterprise architectures, and robust field intelligence tools.
          </Text>
        </Animated.View>

        {/* Brutalist-Inspired Grid Statistics */}
        <View style={styles.statsWrapper}>
          <View style={[styles.statBoxLarge, { backgroundColor: surfaceColor, borderColor: borderSurfaceColor }]}>
            <Text style={[styles.statLargeNumber, { color: theme.text }]}>50K+</Text>
            <Text style={[styles.statLargeLabel, { color: theme.textSecondary }]}>Active Merchants Monitored</Text>
          </View>
          <View style={styles.statBoxSplitRow}>
            <View style={[styles.statBoxSmall, { backgroundColor: surfaceColor, borderColor: borderSurfaceColor }]}>
              <Text style={styles.statSmallNumber}>100%</Text>
              <Text style={[styles.statSmallLabel, { color: theme.textSecondary }]}>Paperless Flow</Text>
            </View>
            <View style={[styles.statBoxSmall, { backgroundColor: theme.primary + '15', borderColor: theme.primary + '30' }]}>
              <Text style={[styles.statSmallNumber, { color: theme.primary }]}>24/7</Text>
              <Text style={[styles.statSmallLabel, { color: theme.textSecondary }]}>Node Support</Text>
            </View>
          </View>
        </View>

        {/* Feature Strip Horizontal Slider Look */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionHeading, { color: theme.text }]}>Platform Core</Text>
          <Text style={[styles.sectionSubheading, { color: theme.textSecondary }]}>Built for speed and ultimate reliance</Text>
          
          <View style={styles.featuresListStack}>
            {FEATURES.map((feature, idx) => (
              <View key={idx} style={[styles.stripCard, { backgroundColor: surfaceColor, borderColor: borderSurfaceColor }]}>
                <View style={[styles.stripIconContainer, { backgroundColor: feature.color + '20' }]}>
                  <Ionicons name={feature.icon} size={22} color={feature.color} />
                </View>
                <View style={styles.stripTextContainer}>
                  <Text style={[styles.stripTitle, { color: theme.text }]}>{feature.title}</Text>
                  <Text style={[styles.stripDesc, { color: theme.textSecondary }]}>{feature.desc}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={theme.textSecondary + '60'} />
              </View>
            ))}
          </View>
        </View>

        {/* Leadership Offset List Design */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionHeading, { color: theme.text }]}>Executive Node</Text>
          <Text style={[styles.sectionSubheading, { color: theme.textSecondary }]}>The minds guiding Nagad&apos;s operational wings</Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.teamHorizontalScroll}>
            {TEAM.map((member, idx) => (
              <View key={idx} style={[styles.leaderProfileCard, { backgroundColor: surfaceColor, borderColor: borderSurfaceColor }]}>
                <View style={[styles.avatarFrame, { borderColor: member.color }]}>
                  <Text style={[styles.avatarInitial, { color: member.color }]}>{member.initial}</Text>
                </View>
                <Text style={[styles.leaderName, { color: theme.text }]} numberOfLines={1}>{member.name}</Text>
                <Text style={[styles.leaderRole, { color: theme.textSecondary }]}>{member.role}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Floating Capsule Style Social Hub */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionHeading, { color: theme.text }]}>Ecosystem Hub</Text>
          <View style={styles.socialCapsuleContainer}>
            {SOCIAL_LINKS.map((social, idx) => (
              <Pressable 
                key={idx} 
                onPress={() => openLink(social.url)} 
                style={({ pressed }) => [
                  styles.socialCapsule, 
                  { backgroundColor: surfaceColor, borderColor: borderSurfaceColor, opacity: pressed ? 0.7 : 1 }
                ]}
              >
                <Ionicons name={social.icon} size={18} color={social.color} />
                <Text style={[styles.socialCapsuleText, { color: theme.text }]}>{social.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Clean, Editorial Information Footer */}
        <View style={[styles.footerBlock, { borderTopColor: borderSurfaceColor }]}>
          <Text style={[styles.footerCopyright, { color: theme.textSecondary }]}>© 2026 Nagad Limited. Ecosystem Architecture.</Text>
          <Text style={[styles.footerAddress, { color: theme.textSecondary + '90' }]}>Corporate HQ • Dhaka, Bangladesh</Text>
        </View>

      </ScrollView>
      <BottomNavbar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 40 },
  
  // Hero Section - Asymmetrical and Complex Geometry Layout
  heroCanvas: {
    height: 240,
    position: 'relative',
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 28,
    marginBottom: 32,
  },
  heroShape: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderBottomRightRadius: 80,
  },
  heroTextFrame: {
    zIndex: 2,
  },
  heroTitleMain: {
    fontSize: 34,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  heroSubtitleSub: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
    marginTop: 2,
  },
  pillBadge: {
    alignSelf: 'flex-start',
    marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  pillBadgeText: {
    fontSize: 11,
    color: '#FFF',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  floatingOrb: {
    position: 'absolute',
    right: 28,
    bottom: -24,
    width: 64,
    height: 64,
    borderRadius: 32,
    padding: 4,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    zIndex: 10,
  },
  orbGradient: {
    flex: 1,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Vision Text Section
  visionSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  visionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 8,
  },
  visionStatement: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26,
    letterSpacing: -0.2,
  },

  // Brutalist Info/Stats Cards Layout
  statsWrapper: {
    paddingHorizontal: 24,
    marginBottom: 36,
    gap: 12,
  },
  statBoxLarge: {
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
  },
  statLargeNumber: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
  },
  statLargeLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  statBoxSplitRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBoxSmall: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
  },
  statSmallNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#10B981',
  },
  statSmallLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },

  // General Section Architecture
  sectionContainer: {
    marginBottom: 36,
  },
  sectionHeading: {
    fontSize: 20,
    fontWeight: '800',
    paddingHorizontal: 24,
    letterSpacing: -0.3,
  },
  sectionSubheading: {
    fontSize: 13,
    paddingHorizontal: 24,
    marginBottom: 16,
  },

  // Interconnected Feature Strips layout
  featuresListStack: {
    paddingHorizontal: 24,
    gap: 10,
  },
  stripCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  stripIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripTextContainer: {
    flex: 1,
    marginLeft: 14,
  // Line padding adjustment
  },
  stripTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  stripDesc: {
    fontSize: 12,
    marginTop: 1,
  },

  // Horizontal Scroll Card Deck for Leaders
  teamHorizontalScroll: {
    paddingLeft: 24,
    paddingRight: 12,
    gap: 12,
  },
  leaderProfileCard: {
    width: width * 0.42,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    alignItems: 'center',
  },
  avatarFrame: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  avatarInitial: {
    fontSize: 18,
    fontWeight: '700',
  },
  leaderName: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  leaderRole: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 3,
    fontWeight: '500',
  },

  // Social Links Capsule UI
  socialCapsuleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 24,
    marginTop: 4,
  },
  socialCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 30,
    borderWidth: 1,
    gap: 8,
  },
  socialCapsuleText: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Corporate Editorial Minimalistic Footer
  footerBlock: {
    marginTop: 16,
    marginHorizontal: 24,
    paddingVertical: 24,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  footerCopyright: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  footerAddress: {
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
});