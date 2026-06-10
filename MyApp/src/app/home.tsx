import { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import HomePage from '../components/HomePage';
import ActivityPage from '../components/ActivityPage';

export default function Home() {
  const [activePage, setActivePage] = useState(0);
  const pageRef = useRef<any>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = pageRef.current as HTMLElement | null;
    if (!el) return;
    let startX = 0;
    const onDown = (e: any) => { startX = e.touches ? e.touches[0].clientX : e.clientX; };
    const onUp = (e: any) => {
      const endX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
      const dx = endX - startX;
      if (dx < -50) setActivePage(1);
      else if (dx > 50) setActivePage(0);
    };
    el.addEventListener('mousedown', onDown);
    el.addEventListener('mouseup', onUp);
    el.addEventListener('touchstart', onDown);
    el.addEventListener('touchend', onUp);
    return () => {
      el.removeEventListener('mousedown', onDown);
      el.removeEventListener('mouseup', onUp);
      el.removeEventListener('touchstart', onDown);
      el.removeEventListener('touchend', onUp);
    };
  }, []);

  return (
    <View style={styles.wrapper}>
      <View style={styles.phone}>

        {/* Pages */}
        <View ref={pageRef} style={styles.pageContainer}>
          <View style={[styles.page, styles.page1, { transform: [{ translateX: activePage === 0 ? 0 : -390 }] }]}>
            <HomePage onSwipeLeft={() => setActivePage(1)} />
          </View>
          <View style={[styles.page, styles.page2, { transform: [{ translateX: activePage === 0 ? 390 : 0 }] }]}>
            <ActivityPage onSwipeRight={() => setActivePage(0)} />
          </View>
        </View>

        {/* Bottom Dots */}
        <View style={styles.bottomDots}>
          <TouchableOpacity onPress={() => setActivePage(0)}>
            <View style={[styles.bottomDot, activePage === 0 && styles.bottomDotActive]} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActivePage(1)}>
            <View style={[styles.bottomDot, activePage === 1 && styles.bottomDotActive]} />
          </TouchableOpacity>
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
    backgroundColor: '#0f1f2e',
  },
  phone: {
    width: 390,
    height: 844,
    overflow: 'hidden',
    borderRadius: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 20,
  },
  pageContainer: {
    flex: 1,
    position: 'relative',
  },
  page: {
    position: 'absolute',
    width: 390,
    height: '100%',
  },
  page1: {
    backgroundColor: '#cfdce8',
  },
  page2: {
    backgroundColor: '#dce8f0',
  },
  bottomDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    backgroundColor: '#2D5A72',
  },
  bottomDot: {
    width: 20,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  bottomDotActive: {
    backgroundColor: '#fff',
  },
});