import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useFonts } from 'expo-font';
import { Poppins_700Bold, Poppins_400Regular } from '@expo-google-fonts/poppins';

export default function SplashScreen() {
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    Poppins_700Bold,
    Poppins_400Regular,
  });

  const logoScale       = useRef(new Animated.Value(0)).current;
  const logoOpacity     = useRef(new Animated.Value(0)).current;
  const logoY           = useRef(new Animated.Value(0)).current;
  const titleOpacity    = useRef(new Animated.Value(0)).current;
  const titleY          = useRef(new Animated.Value(20)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleY       = useRef(new Animated.Value(20)).current;
  const buttonOpacity   = useRef(new Animated.Value(0)).current;
  const buttonY         = useRef(new Animated.Value(30)).current;

  // Logo final pos: paddingTop(80) + half logo height(~105) = ~185px from top
  // Screen center: 844/2 = 422px from top
  // Start offset = 422 - 185 = ~237px below final position
  const LOGO_START_OFFSET = 237;

  useEffect(() => {
    if (!fontsLoaded) return;

    logoY.setValue(LOGO_START_OFFSET);

    Animated.sequence([
      // 1. Logo pops in at screen center
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 5,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),

      // 2. Pause at center
      Animated.delay(600),

      // 3. Logo travels up
      Animated.timing(logoY, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),

      // 4. Title fades + slides up
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(titleY, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),

      // 5. Subtitle fades + slides up
      Animated.parallel([
        Animated.timing(subtitleOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(subtitleY, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),

      // 6. Button springs up
      Animated.parallel([
        Animated.timing(buttonOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(buttonY, {
          toValue: 0,
          friction: 6,
          tension: 80,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <View style={styles.wrapper}>
      <View style={styles.phone}>

        <Image
          source={require('../../assets/Sinyal-BG.png')}
          style={styles.background}
        />

        <View style={styles.content}>

          <Animated.View style={{
            opacity: logoOpacity,
            transform: [{ scale: logoScale }, { translateY: logoY }],
          }}>
            <Image
              source={require('../../assets/Sinyal-Logo.png')}
              style={styles.logo}
            />
          </Animated.View>

          <Animated.Text style={[styles.title, {
            opacity: titleOpacity,
            transform: [{ translateY: titleY }],
          }]}>
            SINYAL
          </Animated.Text>

          <Animated.Text style={[styles.subtitle, {
            opacity: subtitleOpacity,
            transform: [{ translateY: subtitleY }],
          }]}>
            Know when the ground shakes before it does.{'\n'}
            Smart earthquake detection for you and your community.
          </Animated.Text>

        </View>

        <Animated.View style={[styles.buttonWrapper, {
          opacity: buttonOpacity,
          transform: [{ translateY: buttonY }],
        }]}>
          <TouchableOpacity style={styles.button} onPress={() => router.push('/onboarding')}>
            <Text style={styles.buttonText}>Get started</Text>
            <Text style={styles.buttonArrow}>→</Text>
          </TouchableOpacity>
        </Animated.View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  phone: {
    width: 390,
    height: 844,
    backgroundColor: '#b0c4d8',
    overflow: 'hidden',
    borderRadius: 40,
  },
  background: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 80,          // reduced from 120 — moves everything closer to top
    zIndex: 10,
  },
  logo: {
    width: 203,
    height: 211,
    marginBottom: 0,        // reduced from 24 — text hugs the logo
    resizeMode: 'contain',
  },
  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 32,
    color: '#1a2a3a',
    letterSpacing: 0,
    marginBottom: 8,         // reduced from 16
  },
  subtitle: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#2a3a4a',
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 22,
  },
  buttonWrapper: {
    position: 'absolute',
    bottom: 80,
    alignSelf: 'center',
    zIndex: 10,
  },
  button: {
    width: 360,
    height: 80,
    backgroundColor: '#2D5A72',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
  },
  buttonText: {
    fontFamily: 'Poppins_700Bold',
    color: '#fff',
    fontSize: 30,
  },
  buttonArrow: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
  },
});