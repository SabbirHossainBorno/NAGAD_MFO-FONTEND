//components/AddMerchant/PreValidation/Step4_LODVerification.js
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function Step4_LODVerification({ 
  isFaceMatchDone, setShowFaceMatch, onComplete, onPrev,
  primaryColor, primaryDarkColor, textColor, textSecondaryColor, borderColor
}) {
  return (
    <View style={styles.preStepContainer}>
      <LinearGradient colors={[primaryColor, primaryDarkColor]} style={styles.preStepHeader}>
        <View style={styles.stepNumberCircle}>
          <Text style={styles.stepNumberText}>4</Text>
        </View>
        <Text style={styles.preStepTitle}>LOD Verification</Text>
        <Text style={styles.preStepDesc}>Complete LOD verification</Text>
      </LinearGradient>
      <View style={styles.preStepContent}>
        <Pressable onPress={() => setShowFaceMatch(true)} style={[styles.verificationBtn, { backgroundColor: isFaceMatchDone ? '#10B981' : primaryColor }]}>
          <Ionicons name="camera" size={24} color="#fff" />
          <Text style={styles.verificationBtnText}>{isFaceMatchDone ? '✓ LOD Verification Completed' : 'Start LOD Verification'}</Text>
        </Pressable>
        
        <View style={styles.preNavButtons}>
          <Pressable onPress={onPrev} style={[styles.backPreBtn, { borderColor: borderColor }]}><Ionicons name="arrow-back" size={20} color={textColor} /><Text style={[styles.backPreBtnText, { color: textColor }]}>Back</Text></Pressable>
          <Pressable onPress={onComplete} style={[styles.nextPreBtn, { backgroundColor: primaryColor }]}>
            <Text style={styles.nextPreBtnText}>Skip & Continue</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  preStepContainer: { padding: 20 },
  preStepHeader: { alignItems: 'center', padding: 30, borderRadius: 20, marginBottom: 30 },
  stepNumberCircle: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  stepNumberText: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  preStepTitle: { fontSize: 24, fontWeight: '800', color: '#fff', marginTop: 8 },
  preStepDesc: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 8 },
  verificationBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 12, gap: 10 },
  verificationBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  preNavButtons: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 24, marginBottom: 20 },
  backPreBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, borderWidth: 1, gap: 8 },
  backPreBtnText: { fontSize: 15, fontWeight: '600' },
  nextPreBtn: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, gap: 8 },
  nextPreBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});