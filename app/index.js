// app/index.js — Nagad MFO Splash Screen
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Dimensions,
  StatusBar,
  Animated,
  Easing,
} from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../constants/ThemeContext";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

// ─── Ring decoration ──────────────────────────────────────────────────────────
function Ring({ size, color, style }) {
  return (
    <View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: size * 0.055,
          borderColor: color,
        },
        style,
      ]}
    />
  );
}

// ─── Shimmer divider ──────────────────────────────────────────────────────────
function ShimmerBar({ isDarkMode, anim }) {
  return (
    <Animated.View style={{ width: "100%", height: 1, opacity: anim, marginVertical: 20 }}>
      <LinearGradient
        colors={
          isDarkMode
            ? ["transparent", "rgba(192,0,26,0.65)", "transparent"]
            : ["transparent", "rgba(139,0,0,0.28)", "transparent"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ flex: 1 }}
      />
    </Animated.View>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Splash() {
  const router = useRouter();
  const { isDarkMode } = useTheme();

  // Animation values
  const bgFade        = useRef(new Animated.Value(0)).current;
  const ring1Scale    = useRef(new Animated.Value(0.3)).current;
  const ring1Opacity  = useRef(new Animated.Value(0)).current;
  const ring2Scale    = useRef(new Animated.Value(0.3)).current;
  const ring2Opacity  = useRef(new Animated.Value(0)).current;
  const ring3Scale    = useRef(new Animated.Value(0.3)).current;
  const ring3Opacity  = useRef(new Animated.Value(0)).current;
  const logoScale     = useRef(new Animated.Value(0.5)).current;
  const logoOpacity   = useRef(new Animated.Value(0)).current;
  const titleOpacity  = useRef(new Animated.Value(0)).current;
  const titleY        = useRef(new Animated.Value(28)).current;
  const shimmerAnim   = useRef(new Animated.Value(0)).current;
  const subOpacity    = useRef(new Animated.Value(0)).current;
  const subY          = useRef(new Animated.Value(18)).current;
  const btnOpacity    = useRef(new Animated.Value(0)).current;
  const btnY          = useRef(new Animated.Value(24)).current;
  const btnScale      = useRef(new Animated.Value(1)).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;
  const footerY       = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.sequence([
      // 1. Background fade in
      Animated.timing(bgFade, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),

      // 2. Rings bloom (staggered)
      Animated.stagger(110, [
        Animated.parallel([
          Animated.spring(ring3Scale, { toValue: 1, damping: 14, stiffness: 55, useNativeDriver: true }),
          Animated.timing(ring3Opacity, { toValue: 1, duration: 280, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.spring(ring2Scale, { toValue: 1, damping: 13, stiffness: 60, useNativeDriver: true }),
          Animated.timing(ring2Opacity, { toValue: 1, duration: 280, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.spring(ring1Scale, { toValue: 1, damping: 12, stiffness: 65, useNativeDriver: true }),
          Animated.timing(ring1Opacity, { toValue: 1, duration: 280, useNativeDriver: true }),
        ]),
      ]),

      // 3. Logo pop
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, damping: 9, stiffness: 90, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 320, useNativeDriver: true }),
      ]),

      // 4. Title slide up
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(titleY, { toValue: 0, duration: 380, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      ]),

      // 5. Shimmer line
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),

      // 6. Subtitle + tag
      Animated.parallel([
        Animated.timing(subOpacity, { toValue: 1, duration: 380, useNativeDriver: true }),
        Animated.timing(subY, { toValue: 0, duration: 380, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      ]),

      // 7. Button rise
      Animated.parallel([
        Animated.timing(btnOpacity, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(btnY, { toValue: 0, duration: 420, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      ]),

      // 8. Footer fade in
      Animated.parallel([
        Animated.timing(footerOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(footerY, { toValue: 0, duration: 400, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(btnScale, {
      toValue: 0.95,
      useNativeDriver: true,
      stiffness: 200,
      damping: 10,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(btnScale, {
      toValue: 1,
      useNativeDriver: true,
      stiffness: 200,
      damping: 10,
    }).start(() => router.push("/Login"));
  };

  const logoSrc = isDarkMode
    ? require("../assets/logo/Nagad-Vertical-Logo_DARK.png")
    : require("../assets/logo/Nagad-Vertical-Logo_LIGHT.png");

  // Color tokens
  const C = isDarkMode
    ? {
        bg:         ["#0a0000", "#140000", "#1e0000"],
        ring1:      "rgba(192,0,26,0.22)",
        ring2:      "rgba(192,0,26,0.13)",
        ring3:      "rgba(192,0,26,0.07)",
        arcTR:      "rgba(192,0,26,0.18)",
        arcBL:      "rgba(192,0,26,0.12)",
        logoRingBg: "rgba(192,0,26,0.07)",
        logoRingBd: "rgba(192,0,26,0.28)",
        title:      "#ffffff",
        titleSub:   "#c0001a",
        sub:        "#9ca3af",
        btnGrad:    ["#c0001a", "#8b0000", "#5a0000"],
        btnShadow:  "#8b0000",
        footerText: "rgba(255,255,255,0.35)",
        statusBar:  "light-content",
      }
    : {
        bg:         ["#ffffff", "#fdf0f0", "#fce8e8"],
        ring1:      "rgba(139,0,0,0.10)",
        ring2:      "rgba(139,0,0,0.06)",
        ring3:      "rgba(139,0,0,0.03)",
        arcTR:      "rgba(139,0,0,0.10)",
        arcBL:      "rgba(139,0,0,0.07)",
        logoRingBg: "rgba(139,0,0,0.04)",
        logoRingBd: "rgba(139,0,0,0.15)",
        title:      "#1a0000",
        titleSub:   "#8b0000",
        sub:        "#555555",
        btnGrad:    ["#d10000", "#a00000", "#7a0000"],
        btnShadow:  "#a00000",
        footerText: "rgba(0,0,0,0.30)",
        statusBar:  "dark-content",
      };

  const ringCenterTop  = height * 0.42 - (width * 1.1) / 2;
  const ringCenterLeft = (width - width * 1.1) / 2;

  return (
    <Animated.View style={[styles.root, { opacity: bgFade }]}>
      <LinearGradient
        colors={C.bg}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
      />

      <StatusBar
        barStyle={C.statusBar}
        translucent
        backgroundColor="transparent"
      />

      {/* ── Concentric rings ── */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ringWrap,
          {
            top: ringCenterTop,
            left: ringCenterLeft,
            width: width * 1.1,
            height: width * 1.1,
            opacity: ring1Opacity,
            transform: [{ scale: ring1Scale }],
          },
        ]}
      >
        <Ring size={width * 1.1} color={C.ring1} style={styles.ringAbs} />
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.ringWrap,
          {
            top: height * 0.42 - (width * 0.78) / 2,
            left: (width - width * 0.78) / 2,
            width: width * 0.78,
            height: width * 0.78,
            opacity: ring2Opacity,
            transform: [{ scale: ring2Scale }],
          },
        ]}
      >
        <Ring size={width * 0.78} color={C.ring2} style={styles.ringAbs} />
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.ringWrap,
          {
            top: height * 0.42 - (width * 0.50) / 2,
            left: (width - width * 0.50) / 2,
            width: width * 0.50,
            height: width * 0.50,
            opacity: ring3Opacity,
            transform: [{ scale: ring3Scale }],
          },
        ]}
      >
        <Ring size={width * 0.50} color={C.ring3} style={styles.ringAbs} />
      </Animated.View>

      {/* ── Corner arc — top right ── */}
      <View pointerEvents="none" style={styles.arcTRWrap}>
        <View style={[styles.arcTR, { borderColor: C.arcTR }]} />
      </View>

      {/* ── Corner arc — bottom left ── */}
      <View pointerEvents="none" style={styles.arcBLWrap}>
        <View style={[styles.arcBL, { borderColor: C.arcBL }]} />
      </View>

      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>

          {/* Logo — larger size */}
          <Animated.View
            style={{
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
              alignItems: "center",
            }}
          >
            <Image source={logoSrc} style={styles.logo} resizeMode="contain" />
          </Animated.View>

          {/* Title */}
          <Animated.View
            style={{
              opacity: titleOpacity,
              transform: [{ translateY: titleY }],
              alignItems: "center",
              marginTop: 26,
            }}
          >
            <Text style={[styles.title, { color: C.title }]}>NAGAD</Text>
            <Text style={[styles.titleSub, { color: C.titleSub }]}>MFO</Text>
          </Animated.View>

          {/* Shimmer */}
          <ShimmerBar isDarkMode={isDarkMode} anim={shimmerAnim} />

          {/* Subtitle */}
          <Animated.View
            style={{
              opacity: subOpacity,
              transform: [{ translateY: subY }],
              alignItems: "center",
            }}
          >
            <Text style={[styles.sub, { color: C.sub }]}>
              Merchant Onboarding Portal
            </Text>
          </Animated.View>

          {/* CTA Button */}
          <Animated.View
            style={{
              opacity: btnOpacity,
              transform: [{ translateY: btnY }, { scale: btnScale }],
              marginTop: 40,
              width: "100%",
              alignItems: "center",
            }}
          >
            <Pressable
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              android_ripple={{ color: "rgba(255,255,255,0.18)", radius: 140 }}
              style={[styles.btnOuter, { shadowColor: C.btnShadow }]}
            >
              <LinearGradient
                colors={C.btnGrad}
                style={styles.btnGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.btnText}>Get Started</Text>
                <View style={styles.arrowChip}>
                  <Ionicons name="arrow-forward" size={14} color="#fff" />
                </View>
              </LinearGradient>
            </Pressable>
          </Animated.View>

          {/* Footer - POWERED BY NAGAD at bottom */}
          <Animated.View
            style={{
              opacity: footerOpacity,
              transform: [{ translateY: footerY }],
              alignItems: "center",
              marginTop: 40,
            }}
          >
            <Text style={[styles.footerText, { color: C.footerText }]}>
              POWERED BY NAGAD
            </Text>
            <Text style={[styles.version, { color: C.footerText }]}>v1.0.0</Text>
          </Animated.View>

        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },

  // Rings
  ringWrap: {
    position: "absolute",
  },
  ringAbs: {
    position: "absolute",
    top: 0,
    left: 0,
  },

  // Corner arcs
  arcTRWrap: {
    position: "absolute",
    top: -65,
    right: -65,
  },
  arcTR: {
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 30,
  },
  arcBLWrap: {
    position: "absolute",
    bottom: -45,
    left: -45,
  },
  arcBL: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 20,
  },

  // Logo — larger size
  logo: {
    width: 200,  // Increased from 160
    height: 200, // Increased from 160
  },

  // Title
  title: {
    fontSize: 44,
    fontWeight: "900",
    letterSpacing: 8,
    textAlign: "center",
    lineHeight: 46,
  },
  titleSub: {
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: 13,
    textAlign: "center",
    marginTop: 2,
  },

  // Subtitle
  sub: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1.8,
    textAlign: "center",
    textTransform: "uppercase",
  },

  // Button
  btnOuter: {
    width: "84%",
    borderRadius: 50,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 12,
  },
  btnGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 28,
    gap: 12,
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  arrowChip: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.22)",
    justifyContent: "center",
    alignItems: "center",
  },

  // Footer
  footerText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  version: {
    fontSize: 10,
    fontWeight: "500",
    letterSpacing: 1,
    marginTop: 6,
  },
});