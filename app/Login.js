// app/Login.js - COMPLETE WITH VERIFICATION MODAL
import {
  View, Text, TextInput, Pressable, StyleSheet,
  KeyboardAvoidingView, Platform, Dimensions,
  Image, StatusBar, ScrollView, Animated, Easing, Keyboard,
} from "react-native";
import { useRouter } from "expo-router";
import { useState, useRef, useEffect } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../constants/ThemeContext";
import { useLanguage } from "../constants/LanguageContext";
import { useLoading } from "../constants/LoadingContext";
import { SafeAreaView } from "react-native-safe-area-context";
import ConnectionApi from '../services/ConnectionApi';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomAlert } from '../components/CustomAlert';
import VerificationModal from '../components/VerificationModal';

const { width, height } = Dimensions.get("window");

// ─── Animated corner accent on focused input ─────────────────────────────────
function CornerAccent({ color }) {
  return (
    <>
      <View style={[styles.cornerTL, { borderColor: color }]} />
      <View style={[styles.cornerBR, { borderColor: color }]} />
    </>
  );
}

// ─── Blinking secure dot ──────────────────────────────────────────────────────
function SecureDot() {
  const blink = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 0.25, duration: 900, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1,    duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View style={[styles.secureDot, { opacity: blink }]} />
  );
}

// ─── Input field ──────────────────────────────────────────────────────────────
function InputField({
  icon, labelText, placeholder, value, onChangeText,
  keyboardType, autoCapitalize, secureTextEntry,
  rightIcon, onRightIconPress,
  isDarkMode, onSubmitEditing, returnKeyType,
  inputRef, autoCorrect, autoComplete, importantForAutofill,
}) {
  const [focused, setFocused] = useState(false);
  const glowAnim  = useRef(new Animated.Value(0)).current;
  const shiftAnim = useRef(new Animated.Value(0)).current;

  const onFocus = () => {
    setFocused(true);
    Animated.parallel([
      Animated.timing(glowAnim,  { toValue: 1, duration: 220, useNativeDriver: false }),
      Animated.timing(shiftAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
  };
  const onBlur = () => {
    setFocused(false);
    Animated.parallel([
      Animated.timing(glowAnim,  { toValue: 0, duration: 220, useNativeDriver: false }),
      Animated.timing(shiftAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start();
  };

  const borderColor = glowAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: isDarkMode
      ? ["rgba(192,0,26,0.18)", "rgba(192,0,26,0.80)"]
      : ["rgba(139,0,0,0.14)", "rgba(192,0,26,0.72)"],
  });
  const bgColor = glowAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: isDarkMode
      ? ["rgba(255,255,255,0.04)", "rgba(192,0,26,0.07)"]
      : ["rgba(0,0,0,0.03)",       "rgba(192,0,26,0.04)"],
  });
  const labelColor = focused
    ? "#c0001a"
    : isDarkMode ? "rgba(192,0,26,0.60)" : "rgba(139,0,0,0.50)";

  return (
    <View style={styles.fieldOuter}>
      {/* Label row */}
      <View style={styles.fieldLabelRow}>
        <Ionicons name={icon} size={11} color={labelColor} />
        <Text style={[styles.fieldLabel, { color: labelColor }]}>{labelText}</Text>
      </View>

      {/* Input */}
      <Pressable onPress={() => inputRef?.current?.focus()}>
        <Animated.View style={[styles.fieldWrap, { borderColor, backgroundColor: bgColor }]}>
          {focused && <CornerAccent color="rgba(192,0,26,0.65)" />}
          <TextInput
            ref={inputRef}
            placeholder={placeholder}
            placeholderTextColor={isDarkMode ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.22)"}
            style={[styles.fieldInput, { color: isDarkMode ? "#ffffff" : "#1a0000" }]}
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize ?? "none"}
            secureTextEntry={secureTextEntry}
            autoCorrect={autoCorrect ?? false}
            autoComplete={autoComplete ?? "off"}
            importantForAutofill={importantForAutofill ?? "no"}
            onFocus={onFocus}
            onBlur={onBlur}
            onSubmitEditing={onSubmitEditing}
            returnKeyType={returnKeyType ?? "done"}
            blurOnSubmit={false}
          />
          {rightIcon && (
            <Pressable onPress={onRightIconPress} hitSlop={10} style={styles.eyeBtn}>
              <View style={[styles.eyeBtnInner, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)" }]}>
                <Ionicons name={rightIcon} size={16} color={isDarkMode ? "rgba(255,255,255,0.38)" : "rgba(0,0,0,0.32)"} />
              </View>
            </Pressable>
          )}
        </Animated.View>
      </Pressable>
    </View>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Login() {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  const { t } = useLanguage();
  const { showLoading, hideLoading } = useLoading();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, title: '', message: '', type: 'error' });
  
  // Verification Modal States
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);
  const [pendingToken, setPendingToken] = useState(null);
  const [pendingEid, setPendingEid] = useState(null);

  const emailRef    = useRef(null);
  const passwordRef = useRef(null);
  const btnScale    = useRef(new Animated.Value(1)).current;

  // Staggered entrance
  const topAnim   = useRef(new Animated.Value(0)).current;
  const topY      = useRef(new Animated.Value(-20)).current;
  const cardAnim  = useRef(new Animated.Value(0)).current;
  const cardY     = useRef(new Animated.Value(36)).current;
  const scanAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.parallel([
        Animated.timing(topAnim, { toValue: 1, duration: 520, easing: Easing.out(Easing.exp), useNativeDriver: true }),
        Animated.timing(topY,    { toValue: 0, duration: 520, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(cardAnim, { toValue: 1, duration: 480, easing: Easing.out(Easing.exp), useNativeDriver: true }),
        Animated.timing(cardY,    { toValue: 0, duration: 480, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      ]),
    ]).start();
    // Scan line shimmer
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(scanAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const showAlert = (title, message, type = 'error') =>
    setAlertConfig({ visible: true, title, message, type });
  const closeAlert = () => setAlertConfig(p => ({ ...p, visible: false }));

  // Check verification status function
  const checkVerificationStatus = async (token, eid) => {
  try {
    const response = await fetch('http://167.88.38.114:5002/api/users/verify/status', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'X-EID': eid || '',
      },
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error checking verification:', error);
    return { success: false };
  }
};

  // Handle verification success
  const handleVerificationSuccess = async () => {
    console.log('✅ Verification successful, navigating to Dashboard');
    setShowVerificationModal(false);
    router.replace("/Dashboard");
  };

  const handleLogin = async () => {
  Keyboard.dismiss();
  if (!email || !password) {
    showAlert("Missing Information", "Please enter both email and password.", "warning");
    return;
  }
  showLoading("Logging in...");
  try {
    const result = await ConnectionApi.login(email, password);
    hideLoading();
    if (result.success) {
      await AsyncStorage.setItem('officerName', result.user.first_name + ' ' + result.user.last_name);
      
      // Store token and eid for later use
      const token = result.token;
      const eid = result.eid;
      
      // Check verification status
      try {
        const response = await fetch('http://167.88.38.114:5002/api/users/verify/status', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'X-EID': eid || '',
          },
        });
        const verificationResult = await response.json();
        console.log('📋 Verification status response:', verificationResult);
        
        if (verificationResult.success && verificationResult.data?.verification_status === 'PENDING') {
          // Show verification modal
          console.log('⚠️ User verification pending, showing modal');
          setPendingUser(result.user);
          setPendingToken(token);
          setPendingEid(eid);
          setShowVerificationModal(true);
        } else {
          // Verified user goes directly to dashboard
          console.log('✅ User already verified, navigating to Dashboard');
          router.replace("/Dashboard");
        }
      } catch (verifyError) {
        console.error('❌ Error checking verification:', verifyError);
        // If verification check fails, still go to dashboard (fallback)
        router.replace("/Dashboard");
      }
    } else {
      const msg = result.message;
      if (msg.includes("User not found"))       showAlert("Account Not Found", "No account found with this email address.", "error");
      else if (msg.includes("Invalid password")) showAlert("Incorrect Password", "The password you entered is incorrect.", "error");
      else if (msg.includes("Account is"))      showAlert("Account Issue", msg, "warning");
      else                                       showAlert("Login Failed", msg || "Please try again.", "error");
    }
  } catch (error) {
    hideLoading();
    showAlert("Connection Error", "Unable to connect to server. Check your connection.", "error");
  }
};

  const onPressIn  = () => Animated.spring(btnScale, { toValue: 0.96, stiffness: 200, damping: 10, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(btnScale, { toValue: 1,    stiffness: 200, damping: 10, useNativeDriver: true }).start();

  // ── Color tokens — SAME background as original ────────────────────────────
  const C = isDarkMode
    ? {
        bg:         ["#0a0000", "#150000", "#1e0000"],
        arcBorder:  "rgba(192,0,26,0.16)",
        statusBar:  "light-content",
        // Card
        cardBg:     "rgba(255,255,255,0.04)",
        cardBorder: "rgba(192,0,26,0.18)",
        // Typography
        title:      "#ffffff",
        sub:        "rgba(255,255,255,0.35)",
        // Accent
        accent:     "#c0001a",
        accentMid:  "rgba(192,0,26,0.70)",
        accentLow:  "rgba(192,0,26,0.18)",
        // Divider
        divider:    "rgba(192,0,26,0.28)",
        // Badge
        badgeBg:    "rgba(192,0,26,0.16)",
        badgeBorder:"rgba(192,0,26,0.35)",
        badgeTxt:   "rgba(192,0,26,0.90)",
        // Forgot
        forgot:     "#c0001a",
        // Separator
        sep:        "rgba(255,255,255,0.06)",
        // Footer
        footer:     "rgba(255,255,255,0.22)",
        // Button
        btnGrad:    ["#c0001a", "#8b0000", "#5a0000"],
        btnShadow:  "#7a0000",
        // Hi-line
        hi:         "rgba(192,0,26,0.70)",
      }
    : {
        bg:         ["#ffffff", "#fdf0f0", "#fce8e8"],
        arcBorder:  "rgba(139,0,0,0.10)",
        statusBar:  "dark-content",
        cardBg:     "rgba(255, 255, 255, 0.88)",
        cardBorder: "rgba(139,0,0,0.12)",
        title:      "#1a0000",
        sub:        "rgba(0,0,0,0.36)",
        accent:     "#c0001a",
        accentMid:  "rgba(192,0,26,0.65)",
        accentLow:  "rgba(192,0,26,0.10)",
        divider:    "rgba(139,0,0,0.18)",
        badgeBg:    "rgba(192,0,26,0.10)",
        badgeBorder:"rgba(192,0,26,0.25)",
        badgeTxt:   "#8b0000",
        forgot:     "#8b0000",
        sep:        "rgba(0,0,0,0.07)",
        footer:     "rgba(0,0,0,0.28)",
        btnGrad:    ["#d10000", "#a00000", "#7a0000"],
        btnShadow:  "#a00000",
        hi:         "rgba(139,0,0,0.60)",
      };

  const logoSrc = isDarkMode
    ? require("../assets/logo/Nagad-Vertical-Logo_DARK.png")
    : require("../assets/logo/Nagad-Vertical-Logo_LIGHT.png");

  // Scan line Y translation
  const scanY = scanAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, height * 0.85] });

  return (
    <View style={styles.root}>
      {/* ── Background — ORIGINAL ── */}
      <LinearGradient colors={C.bg} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
      <StatusBar barStyle={C.statusBar} translucent backgroundColor="transparent" />

      {/* Decorative arcs — ORIGINAL */}
      <View pointerEvents="none" style={styles.arcTRWrap}>
        <View style={[styles.arcTR, { borderColor: C.arcBorder }]} />
      </View>
      <View pointerEvents="none" style={styles.arcBLWrap}>
        <View style={[styles.arcBL, { borderColor: C.arcBorder }]} />
      </View>

      {/* Animated scan line — futuristic touch */}
      <Animated.View
        pointerEvents="none"
        style={[styles.scanLine, { transform: [{ translateY: scanY }] }]}
      />

      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={styles.kav}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <Animated.View
              style={[styles.topZone, { opacity: topAnim, transform: [{ translateY: topY }] }]}
            >
              {/* Logo row */}
              <View style={styles.logoRow}>
                <View style={[styles.logoIconBox, { backgroundColor: C.accentLow, borderColor: C.accentMid }]}>
                  <Image source={logoSrc} style={styles.logoImg} resizeMode="contain" />
                </View>
                <View style={styles.logoTextGroup}>
                  <Text style={[styles.appName, { color: C.title }]}>NAGAD MFO</Text>
                  <View style={styles.portalPillRow}>
                    <View style={[styles.portalPillDot, { backgroundColor: C.accent }]} />
                    <Text style={[styles.portalPill, { color: C.hi }]}>FIELD OFFICER PORTAL</Text>
                  </View>
                </View>
              </View>

              {/* Horizontal rule with gradient */}
              <LinearGradient
                colors={["transparent", C.divider, "transparent"]}
                style={styles.hrLine}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
            </Animated.View>

            {/* ── Card ── */}
            <Animated.View
              style={[
                styles.card,
                {
                  backgroundColor: C.cardBg,
                  borderColor: C.cardBorder,
                  opacity: cardAnim,
                  transform: [{ translateY: cardY }],
                },
              ]}
            >
              {/* Card top accent strip */}
              <View style={styles.cardTopStrip}>
                <View style={[styles.cardTopStripLine, { backgroundColor: C.accent }]} />
              </View>

              {/* Heading */}
              <View style={styles.heading}>
                <View style={styles.headingInner}>
                  <View style={[styles.headingDash, { backgroundColor: C.accent }]} />
                  <Text style={[styles.headingHi, { color: C.hi }]}>WELCOME BACK</Text>
                </View>
                <Text style={[styles.headingTitle, { color: C.title }]}>Sign In</Text>
                <Text style={[styles.headingSub, { color: C.sub }]}>
                  Access your officer dashboard
                </Text>
              </View>

              <View style={[styles.cardSep, { backgroundColor: C.sep }]} />

              {/* Fields */}
              <InputField
                inputRef={emailRef}
                icon="mail-outline"
                labelText="EMAIL ADDRESS"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                importantForAutofill="no"
                isDarkMode={isDarkMode}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />

              <InputField
                inputRef={passwordRef}
                icon="lock-closed-outline"
                labelText="PASSWORD"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
                onRightIconPress={() => setShowPassword(!showPassword)}
                isDarkMode={isDarkMode}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />

              {/* Forgot password */}
              <Pressable onPress={() => {}} hitSlop={10} style={styles.forgotRow}>
                <View style={[styles.forgotLine, { backgroundColor: C.forgot }]} />
                <Text style={[styles.forgotTxt, { color: C.forgot }]}>Forgot Password?</Text>
              </Pressable>

              {/* Sign in button */}
              <Animated.View style={{ transform: [{ scale: btnScale }] }}>
                <Pressable
                  onPress={handleLogin}
                  onPressIn={onPressIn}
                  onPressOut={onPressOut}
                  android_ripple={{ color: "rgba(255,255,255,0.18)" }}
                  style={[styles.btnOuter, { shadowColor: C.btnShadow }]}
                >
                  <LinearGradient
                    colors={C.btnGrad}
                    style={styles.btnGrad}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <View style={styles.btnShine} />
                    <Text style={styles.btnTxt}>Sign In</Text>
                    <View style={styles.btnChip}>
                      <Ionicons name="arrow-forward" size={14} color="#fff" />
                    </View>
                  </LinearGradient>
                </Pressable>
              </Animated.View>

              {/* Footer */}
              <View style={styles.footerRow}>
                <Ionicons name="shield-checkmark-outline" size={12} color={C.footer} />
                <Text style={[styles.footerTxt, { color: C.footer }]}>
                  Contact admin for account access
                </Text>
              </View>

              {/* Secure session badge */}
              <View style={[styles.secureBadge, { backgroundColor: C.badgeBg, borderColor: C.badgeBorder }]}>
                <SecureDot />
                <Text style={[styles.secureTxt, { color: C.badgeTxt }]}>SECURED SESSION</Text>
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={closeAlert}
      />

      {/* Verification Modal */}
      <VerificationModal
        visible={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
        onVerified={handleVerificationSuccess}
        isDarkMode={isDarkMode}
        primaryColor="#c0001a"
        userEmail={pendingUser?.email || email}
        userName={pendingUser?.first_name}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  kav:  { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 36,
  },

  // ── Original arcs ──────────────────────────────────────────────────────────
  arcTRWrap: { position: "absolute", top: -65,  right: -65 },
  arcTR:     { width: 180, height: 180, borderRadius: 90,  borderWidth: 28 },
  arcBLWrap: { position: "absolute", bottom: -45, left: -45 },
  arcBL:     { width: 120, height: 120, borderRadius: 60,  borderWidth: 20 },

  // ── Scan line ──────────────────────────────────────────────────────────────
  scanLine: {
    position: "absolute",
    left: 0, right: 0,
    height: 1,
    backgroundColor: "rgba(192,0,26,0.25)",
  },

  // ── Top zone ──────────────────────────────────────────────────────────────
  topZone: { marginBottom: 20 },
  secureBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 0.5,
    marginBottom: 20,
  },
  secureDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#c0001a",
  },
  secureTxt: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 20,
  },
  logoIconBox: {
    width: 58,
    height: 58,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logoImg: { width: 46, height: 46 },
  logoTextGroup: { flex: 1 },
  appName: {
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: 3.5,
    lineHeight: 26,
  },
  portalPillRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 5,
  },
  portalPillDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  portalPill: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.4,
  },

  hrLine: { height: 1 },

  // ── Card ──────────────────────────────────────────────────────────────────
  card: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 8,
  },

  cardTopStrip: {
    height: 3,
    paddingHorizontal: 32,
    overflow: "hidden",
  },
  cardTopStripLine: {
    flex: 1,
    height: "100%",
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    opacity: 0.9,
  },

  heading: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 18 },
  headingInner: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  headingDash: { width: 18, height: 1.5, borderRadius: 1 },
  headingHi:   { fontSize: 9, fontWeight: "700", letterSpacing: 2 },
  headingTitle:{ fontSize: 26, fontWeight: "900", letterSpacing: -0.5, lineHeight: 30, marginBottom: 4 },
  headingSub:  { fontSize: 12, fontWeight: "500", lineHeight: 17 },

  cardSep: { height: 1, marginHorizontal: 22, marginBottom: 18 },

  fieldOuter: { paddingHorizontal: 22, marginBottom: 16 },
  fieldLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 7,
  },
  fieldLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  fieldWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    height: 52,
    paddingHorizontal: 16,
    position: "relative",
    overflow: "hidden",
  },
  cornerTL: {
    position: "absolute",
    top: 0, left: 0,
    width: 12, height: 12,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderTopLeftRadius: 14,
  },
  cornerBR: {
    position: "absolute",
    bottom: 0, right: 0,
    width: 12, height: 12,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    borderBottomRightRadius: 14,
  },
  fieldInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    paddingVertical: 0,
  },
  eyeBtn: { paddingLeft: 8 },
  eyeBtnInner: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },

  forgotRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 5,
    paddingHorizontal: 22,
    marginBottom: 22,
    marginTop: -4,
  },
  forgotLine: { width: 12, height: 1 },
  forgotTxt: { fontSize: 12, fontWeight: "700", letterSpacing: 0.2 },

  btnOuter: {
    marginHorizontal: 22,
    borderRadius: 16,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.40,
    shadowRadius: 16,
    elevation: 10,
  },
  btnGrad: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    position: "relative",
  },
  btnShine: {
    position: "absolute",
    top: 0, left: 0, right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  btnTxt: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1,
  },
  btnChip: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },

  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 20,
  },
  footerTxt: {
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: 0.2,
  },
});