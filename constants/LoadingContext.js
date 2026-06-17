// ═══════════════════════════════════════════════════════════════
// LoadingContext — "Premium Fintech"
// Transparent blur glass backdrop — no solid bg, screen shows through
// ═══════════════════════════════════════════════════════════════
import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import {
  View, StyleSheet, Modal, Animated,
  Easing, Text, Image, Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from './ThemeContext';

const LoadingContext = createContext();

export function useLoading() {
  const ctx = useContext(LoadingContext);
  if (!ctx) throw new Error('useLoading must be used within LoadingProvider');
  return ctx;
}

// ── Thin precision ring ──────────────────────────────────────────
function PrecisionRing({ size, width, color1, color2, duration, cw = true, phase = 0 }) {
  const rot = useRef(new Animated.Value(phase)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rot, {
        toValue: phase + 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const rotate = rot.interpolate({
    inputRange: [phase, phase + 1],
    outputRange: cw ? ['0deg', '360deg'] : ['360deg', '0deg'],
  });
  return (
    <Animated.View
      style={[
        styles.ringBase,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: width,
          borderColor: 'transparent',
          borderTopColor: color1,
          borderRightColor: color2,
          transform: [{ rotate }],
        },
      ]}
    />
  );
}

// ── Ripple pulse ─────────────────────────────────────────────────
function Ripple({ delay, color, size }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: 2200,
          easing: Easing.out(Easing.exp),
          useNativeDriver: true,
        }),
        Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const scale   = anim.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1.9] });
  const opacity = anim.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 0.5, 0] });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ringBase,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1,
          borderColor: color,
          transform: [{ scale }],
          opacity,
        },
      ]}
    />
  );
}

// ── Animated progress bar ────────────────────────────────────────
function ProgressBar({ color }) {
  const prog = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(prog, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(prog, {
          toValue: 0,
          duration: 600,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const width   = prog.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const opacity = prog.interpolate({ inputRange: [0, 0.05, 0.95, 1], outputRange: [0, 1, 1, 0] });
  return (
    <View style={styles.barTrack}>
      <Animated.View style={[styles.barFill, { width, backgroundColor: color, opacity }]} />
    </View>
  );
}

// ── Main Provider ────────────────────────────────────────────────
export function LoadingProvider({ children }) {
  const { theme, isDarkMode } = useTheme();
  const [visible, setVisible]   = useState(false);
  const [message, setMessage]   = useState('Loading...');

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.82)).current;
  const logoScale = useRef(new Animated.Value(1)).current;
  const logoFlip  = useRef(new Animated.Value(0)).current;
  const glowAnim  = useRef(new Animated.Value(0)).current;
  const textOp    = useRef(new Animated.Value(0)).current;
  const textY     = useRef(new Animated.Value(8)).current;

  const flipInterp = logoFlip.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '90deg', '0deg'],
  });

  const showLoading = (msg = 'Loading...') => {
    setMessage(msg);
    setVisible(true);

    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 80, friction: 8, useNativeDriver: true }),
    ]).start();

    Animated.timing(textOp, { toValue: 1, duration: 500, delay: 250, useNativeDriver: true }).start();
    Animated.timing(textY,  { toValue: 0, duration: 500, delay: 250, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();

    // Logo breathe
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoScale, { toValue: 1.07, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(logoScale, { toValue: 0.96, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    // Coin flip every 3s
    Animated.loop(
      Animated.sequence([
        Animated.delay(2000),
        Animated.timing(logoFlip, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(logoFlip, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();

    // Glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1400, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.2, duration: 1400, useNativeDriver: true }),
      ])
    ).start();
  };

  const hideLoading = () => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 0, duration: 220, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.88, duration: 220, useNativeDriver: true }),
    ]).start(() => {
      setVisible(false);
      fadeAnim.setValue(0);  scaleAnim.setValue(0.82);
      logoScale.setValue(1); logoFlip.setValue(0);
      glowAnim.setValue(0);  textOp.setValue(0); textY.setValue(8);
    });
  };

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.7] });
  const glowScale   = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.2] });

  const GOLD  = '#F5C842';
  const GREEN = theme.primary || '#22C55E';
  const MID   = '#A3E635';

  return (
    <LoadingContext.Provider value={{ showLoading, hideLoading, isLoading: visible }}>
      {children}

      <Modal transparent animationType="none" visible={visible} statusBarTranslucent>
        <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>

<View style={styles.darkTint} />
<BlurView
  intensity={isDarkMode ? 85 : 95}
  tint="dark"
  style={StyleSheet.absoluteFillObject}
/>

{/* Liquid sheen */}
<LinearGradient
  colors={[
    'rgba(255,255,255,0.045)',
    'rgba(255,255,255,0.015)',
    'transparent',
    'rgba(0,0,0,0.10)',
  ]}
  start={{ x: 0.2, y: 0 }}
  end={{ x: 0.8, y: 1 }}
  style={StyleSheet.absoluteFillObject}
  pointerEvents="none"
/>

          {/* Subtle gold warmth bleed from the rings */}
          <LinearGradient
            colors={['transparent', 'rgba(245,200,66,0.035)', 'transparent']}
            start={{ x: 0, y: 0.4 }}
            end={{ x: 1, y: 0.6 }}
            style={StyleSheet.absoluteFillObject}
            pointerEvents="none"
          />

          {/* ── Spinner stage ── */}
          <Animated.View style={[styles.stage, { transform: [{ scale: scaleAnim }] }]}>
            {/* Ripples */}
            <Ripple delay={0}    color={GOLD}  size={72} />
            <Ripple delay={700}  color={GREEN} size={72} />
            <Ripple delay={1400} color={GOLD}  size={72} />

            {/* Glow aura */}
            <Animated.View
              style={[
                styles.aura,
                {
                  opacity: glowOpacity,
                  transform: [{ scale: glowScale }],
                  backgroundColor: GREEN + '30',
                  shadowColor: GREEN,
                },
              ]}
            />

            {/* Outer ring — slow gold */}
            <PrecisionRing size={140} width={1.5} color1={GOLD}  color2={GOLD + '22'}  duration={5000} cw />
            {/* Mid ring — medium green */}
            <PrecisionRing size={116} width={2}   color1={GREEN} color2={GREEN + '44'} duration={3000} cw={false} />
            {/* Inner ring — fast mixed */}
            <PrecisionRing size={92}  width={2.5} color1={MID}   color2={GOLD + '66'}  duration={1800} cw />

            {/* Logo */}
            <Animated.View
              style={[
                styles.logoWrap,
                {
                  transform: [
                    { rotateY: flipInterp },
                    { scale: logoScale },
                  ],
                },
              ]}
            >
              <Image
                source={require('../assets/logo/LoadingLogo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </Animated.View>

            {/* Tick marks */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
              const rad = (deg - 90) * (Math.PI / 180);
              const r = 54;
              const x = 70 + r * Math.cos(rad) - 1;
              const y = 70 + r * Math.sin(rad) - 3;
              return (
                <View
                  key={i}
                  style={[
                    styles.tick,
                    {
                      left: x,
                      top:  y,
                      backgroundColor: i % 2 === 0 ? GOLD + 'cc' : GREEN + '88',
                      transform: [{ rotate: `${deg}deg` }],
                    },
                  ]}
                />
              );
            })}
          </Animated.View>

          {/* Message */}
          <Animated.View style={{ opacity: textOp, transform: [{ translateY: textY }], alignItems: 'center' }}>
            <Text style={styles.msgMain}>{message}</Text>
          </Animated.View>

          {/* Progress bar */}
          <View style={{ marginTop: 20 }}>
            <ProgressBar color={GOLD} />
          </View>

        </Animated.View>
      </Modal>
    </LoadingContext.Provider>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  ringBase: {
    position: 'absolute',
  },
  aura: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 28,
    elevation: 20,
  },
  logoWrap: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 56,
    height: 56,
  },
  tick: {
    position: 'absolute',
    width: 2,
    height: 6,
    borderRadius: 1,
  },
  msgMain: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E2E8F0',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  barTrack: {
    width: 140,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 1,
  },
  darkTint: {
  ...StyleSheet.absoluteFillObject,
  backgroundColor: 'rgba(0, 0, 0, 0.30)',
  zIndex: -1,
},
});