import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';

const slides = [
  {
    id: 0,
    title: 'Forecast Earthquake Activity',
    subtitle: 'Find out if an earthquake may happen near you. See where it could strike, how strong it might be, and what to expect.',
    image: require('../../assets/onboarding1.png'),
  },
  {
    id: 1,
    title: 'Be Ready in Just a Few Steps',
    subtitle: 'Track earthquake activity quickly and easily. Stay ahead of seismic events in just a few taps and be ready anytime.',
    image: require('../../assets/onboarding2.png'),
  },
  {
    id: 2,
    title: 'Stay Informed. Stay Safe.',
    subtitle: 'View seismic forecasts quickly and smoothly. Browse earthquake data in just a few taps and stay aware anytime.',
    image: require('../../assets/onboarding3.png'),
  },
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);
  const router = useRouter();

  const handleNext = () => {
    if (current < slides.length - 1) {
      setCurrent(current + 1);
    } else {
      router.push('/home');
    }
  };

  const handleSkip = () => {
    router.push('/home');
  };

  const slide = slides[current];

  return (
    <View style={styles.wrapper}>
      <View style={styles.phone}>

        {/* Full screen image behind everything */}
        <Image
          source={slide.image}
          style={styles.image}
        />

        {/* Content box at bottom, semi transparent */}
        <View style={styles.content}>

          <Text style={styles.title}>{slide.title}</Text>

          <Text style={styles.subtitle}>{slide.subtitle}</Text>

          <View style={styles.dots}>
            {slides.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === current && styles.activeDot]}
              />
            ))}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity onPress={handleSkip}>
              <Text style={styles.skip}>Skip</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextArrow}>→</Text>
            </TouchableOpacity>
          </View>

        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  phone: {
    width: 390,
    height: 844,
    overflow: 'hidden',
    borderRadius: 40,
  },
  image: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 30,
    paddingTop: 30,
    paddingBottom: 40,
    gap: 16,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#2D5A72',
    lineHeight: 30,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#444',
    lineHeight: 20,
    textAlign: 'center',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 28,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  activeDot: {
    backgroundColor: '#2D5A72',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skip: {
    fontSize: 16,
    color: '#1a2a3a',
    fontWeight: '600',
  },
  nextButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2D5A72',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2D5A72',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  nextArrow: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
});