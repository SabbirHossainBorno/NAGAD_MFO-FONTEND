// app/Privacy.js - NEXT-GEN PREMIUM MODERN PRIVACY HUD
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Navbar from "../components/Navbar";
import BottomNavbar from "../components/BottomNavbar";
import { useTheme } from "../constants/ThemeContext";

const PRIVACY_SECTIONS = [
  {
    title: 'Information We Collect',
    icon: 'cube-outline',
    content: 'Personal identifiers including name, email, phone number, NID verification benchmarks, corporate documentation, and banking nodes to process application pathways smoothly.',
  },
  {
    title: 'How We Use Your Information',
    icon: 'git-network-outline',
    content: 'To authorize merchant compatibility vectors, process immediate digital onboarding, distribute technical upgrades, and secure strict regulatory compliance structures.',
  },
  {
    title: 'Data Security Matrix',
    icon: 'shield-lock-outline',
    content: 'We scale industry-leading multi-layer cryptographic encryption protocols, secure local data isolation vaults, and run randomized penetration matrix test cycles.',
  },
  {
    title: 'Data Lifecycle & Retention',
    icon: 'hourglass-outline',
    content: 'Information persists active for the lifecycle duration of your system node. Data purging protocols can be initiated on-demand via formal support channels.',
  },
  {
    title: 'Your Compliance Rights',
    icon: 'finger-print-outline',
    content: 'You retain full access coordinates to adjust, extract, or dissolve your internal platform tracking indexes by alerting our automated data handling officer node.',
  },
  {
    title: 'Cookies & Environment Logs',
    icon: 'hardware-chip-outline',
    content: 'Localized environment tokens are monitored exclusively to sustain persistent session health, streamline caching speed, and capture interface diagnostic errors.',
  },
  {
    title: 'Framework Adjustments',
    icon: 'sync-outline',
    content: 'This policy morphs dynamically alongside updated system layers. Important operational revisions will generate automated prompt triggers directly inside your app terminal.',
  },
];

export default function Privacy() {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();

  const lastUpdated = 'June 2026';

  // Computed layout variables based on the active dark/light mode context
  const structuralSurface = isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.015)';
  const borderSurface = isDarkMode ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.04)';
  const nodeLineColor = isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)';

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primary} />
      <Navbar title="Privacy Center" showBack />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        
        {/* Editorial Top Hero Canvas */}
        <View style={styles.topIdentityCanvas}>
          <LinearGradient
            colors={[theme.primary, theme.primaryDark || '#EF4444']}
            style={styles.geometricBackgroundShape}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <View style={styles.heroTextGroup}>
            <Text style={styles.metaLabelText}>TRUST ARCHITECTURE</Text>
            <Text style={styles.mainTitleText}>Privacy Shield</Text>
            <View style={styles.timestampBadge}>
              <Ionicons name="time-outline" size={12} color="rgba(255,255,255,0.8)" />
              <Text style={styles.timestampBadgeText}>Active • Updated {lastUpdated}</Text>
            </View>
          </View>
        </View>

        {/* Minimalist Overview Core */}
        <View style={styles.introStatementBlock}>
          <Text style={[styles.introStatementText, { color: theme.text }]}>
            At <Text style={{ color: theme.primary, fontWeight: '800' }}>Nagad MFO</Text>, privacy is built directly into our codebase. This legal architecture defines our handling constraints over your operational system logs.
          </Text>
        </View>

        {/* Chronological Left-Anchored Node Timeline */}
        <View style={styles.timelineContainer}>
          {/* Visual Vertical Central Track Line */}
          <View style={[styles.verticalTrackLine, { backgroundColor: nodeLineColor }]} />

          {PRIVACY_SECTIONS.map((section, index) => (
            <View key={index} style={styles.timelineItemNode}>
              
              {/* Left Segment: Bullet Node Accent */}
              <View style={[styles.nodeIndicatorCircle, { backgroundColor: theme.background, borderColor: theme.primary }]}>
                <View style={[styles.nodeIndicatorInnerCore, { backgroundColor: theme.primary }]} />
              </View>

              {/* Right Segment: Modern Glass Content Cell */}
              <View style={[styles.nodeContentCell, { backgroundColor: structuralSurface, borderColor: borderSurface }]}>
                <View style={styles.nodeHeaderRow}>
                  <View style={[styles.iconWrapperFrame, { backgroundColor: theme.primary + '12' }]}>
                    <Ionicons name={section.icon} size={18} color={theme.primary} />
                  </View>
                  <Text style={[styles.nodeTitleHeading, { color: theme.text }]}>{section.title}</Text>
                </View>
                <Text style={[styles.nodeBodyText, { color: theme.textSecondary }]}>
                  {section.content}
                </Text>
              </View>

            </View>
          ))}
        </View>

        {/* Dedicated Highlighted Callout for Contact / DPO */}
        <View style={[styles.interactiveContactCard, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '25' }]}>
          <LinearGradient colors={[theme.primary, theme.primaryDark || '#E11D48']} style={styles.contactIconCircle}>
            <Ionicons name="mail" size={20} color="#fff" />
          </LinearGradient>
          <View style={styles.contactTextFrame}>
            <Text style={[styles.contactCardTitle, { color: theme.text }]}>Data Protection Desk</Text>
            <Text style={[styles.contactCardDesc, { color: theme.textSecondary }]}>
              Queries regarding security layers or local processing logs? Reach out directly via <Text style={styles.highlightTextLink}>dpo@nagad.com.bd</Text> or dial the direct network terminal at <Text style={styles.highlightTextLink}>16483</Text>.
            </Text>
          </View>
        </View>

        {/* Clean Global Consent Disclaimer */}
        <View style={styles.consentFooterStrip}>
          <Ionicons name="finger-print" size={16} color={theme.textSecondary + '80'} />
          <Text style={[styles.consentFooterText, { color: theme.textSecondary }]}>
            Continued usage of the Nagad MFO application confirms your cryptographic signature and consent to these active integrity patterns.
          </Text>
        </View>

      </ScrollView>
      <BottomNavbar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 40 },
  
  // Fluid Geometry Header Section
  topIdentityCanvas: {
    height: 220,
    position: 'relative',
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 24,
    marginBottom: 24,
  },
  geometricBackgroundShape: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderBottomLeftRadius: 64,
  },
  heroTextGroup: {
    zIndex: 3,
  },
  metaLabelText: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 2,
    marginBottom: 4,
  },
  mainTitleText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  timestampBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: 10,
    backgroundColor: 'rgba(0,0,0,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  timestampBadgeText: {
    fontSize: 11,
    color: '#FFF',
    fontWeight: '600',
  },

  // Overview Card Text
  introStatementBlock: {
    paddingHorizontal: 24,
    marginBottom: 28,
  },
  introStatementText: {
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '500',
    letterSpacing: -0.1,
  },

  // Chronological Left-Track Layout Architecture
  timelineContainer: {
    position: 'relative',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  verticalTrackLine: {
    position: 'absolute',
    left: 33, // Pinpointed to match center alignment of the circles
    top: 10,
    bottom: 10,
    width: 2,
  },
  timelineItemNode: {
    flexDirection: 'row',
    marginBottom: 16,
    position: 'relative',
  },
  nodeIndicatorCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    zIndex: 5,
  },
  nodeIndicatorInnerCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  nodeContentCell: {
    flex: 1,
    marginLeft: 18,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  nodeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  iconWrapperFrame: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeTitleHeading: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  nodeBodyText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '400',
  },

  // Interactive Bottom Contact Highlights
  interactiveContactCard: {
    marginHorizontal: 24,
    marginTop: 12,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    flexDirection: 'row',
    gap: 16,
  },
  contactIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  contactTextFrame: {
    flex: 1,
  },
  contactCardTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
    marginBottom: 4,
  },
  contactCardDesc: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  highlightTextLink: {
    fontWeight: '700',
    textDecorationLine: 'underline',
  },

  // Minimalist Core Bottom Consent Footer
  consentFooterStrip: {
    marginTop: 28,
    marginHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
  },
  consentFooterText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
});