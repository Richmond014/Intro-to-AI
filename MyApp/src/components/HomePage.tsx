import { useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Platform, PanResponder, findNodeHandle, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold, Poppins_800ExtraBold, Poppins_900Black } from '@expo-google-fonts/poppins';
import { LinearGradient } from 'expo-linear-gradient';
import MapViewer from './MapViewer';


const { WebView } = Platform.OS !== 'web' ? require('react-native-webview') : { WebView: null };

const fonts = {
  regular:   'Poppins_400Regular',
  medium:    'Poppins_500Medium',
  semiBold:  'Poppins_600SemiBold',
  bold:      'Poppins_700Bold',
  extraBold: 'Poppins_800ExtraBold',
  black:     'Poppins_900Black',
};

// ✅ Swap any null with require('../assets/your-icon.png') when ready
const icons = {
  search:   require('../../assets/darkSearch.png'),
  settings: require('../../assets/Settings.png'),
  forecast: require('../../assets/forecast.png'),
  calendar: require('../../assets/month.png'),
  chart:    require('../../assets/chart.png'),
};

// ─── CHART CONFIG ────────────────────────────────────────────────────────────
const CHART_CONFIG = {
  yMax: 8,
  yMin: 0,
  yStep: 2,
  pastEvents: [
    { label: 'E1',  magnitude: 5.0 },
    { label: 'E2',  magnitude: 6.0 },
    { label: 'E9',  magnitude: 3.0 },
    { label: 'E13', magnitude: 5.2 },
    { label: 'E17', magnitude: 6.2 },
    { label: 'E25', magnitude: 2.3 },
    { label: 'E₃₀', magnitude: 5.8 },
  ],
  forecastEvents: [
    { label: 'Eₙ', magnitude: 7.5 },
  ],
};

function buildChartHTML(cfg: typeof CHART_CONFIG) {
  const PAD_LEFT = 34, PAD_RIGHT = 10, PAD_TOP = 12, PAD_BOTTOM = 20;
  const W = 320, H = 175;
  const chartW = W - PAD_LEFT - PAD_RIGHT;
  const chartH = H - PAD_TOP - PAD_BOTTOM;
  const allEvents = [...cfg.pastEvents, ...cfg.forecastEvents];
  const n = allEvents.length;
  const xStep = chartW / (n - 1);
  const toY = (mag: number) => PAD_TOP + chartH - ((mag - cfg.yMin) / (cfg.yMax - cfg.yMin)) * chartH;
  const toX = (i: number) => PAD_LEFT + i * xStep;

  const yLines: string[] = [];
  for (let v = cfg.yMin; v <= cfg.yMax; v += cfg.yStep) {
    const y = toY(v);
    yLines.push(`
      <line x1="${PAD_LEFT}" y1="${y}" x2="${W - PAD_RIGHT}" y2="${y}"
        stroke="#e2e8f0" stroke-width="0.6" stroke-dasharray="4,3"/>
      <text x="${PAD_LEFT - 4}" y="${y + 3.5}" text-anchor="end"
        font-size="9" font-weight="600" fill="#64748b">${v.toFixed(1)}</text>
    `);
  }

  const pastPts = cfg.pastEvents.map((e, i) => ({ x: toX(i), y: toY(e.magnitude) }));
  const forecastPts = cfg.forecastEvents.map((e, i) => ({
    x: toX(cfg.pastEvents.length + i),
    y: toY(e.magnitude),
  }));
  const pastPolyline = pastPts.map(p => `${p.x},${p.y}`).join(' ');
  const pastArea = [
    ...pastPts.map(p => `${p.x},${p.y}`),
    `${pastPts[pastPts.length - 1].x},${PAD_TOP + chartH}`,
    `${pastPts[0].x},${PAD_TOP + chartH}`,
  ].join(' ');
  const lastPast = pastPts[pastPts.length - 1];
  const forecastPolyline = [lastPast, ...forecastPts].map(p => `${p.x},${p.y}`).join(' ');
  const forecastArea = [
    lastPast, ...forecastPts,
    { x: forecastPts[forecastPts.length - 1].x, y: PAD_TOP + chartH },
    { x: lastPast.x, y: PAD_TOP + chartH },
  ].map(p => `${p.x},${p.y}`).join(' ');
  const pastDots = pastPts.map(p =>
    `<circle cx="${p.x}" cy="${p.y}" r="3" fill="#5B9BD5" stroke="white" stroke-width="1"/>`
  ).join('');
  const forecastDots = forecastPts.map(p =>
    `<circle cx="${p.x}" cy="${p.y}" r="3" fill="#F4A261" stroke="white" stroke-width="1"/>`
  ).join('');
  const xLabels = allEvents.map((e, i) => {
    const x = toX(i);
    const isForecast = i >= cfg.pastEvents.length;
    return `<text x="${x}" y="${H - 2}" text-anchor="middle"
      font-size="9" font-weight="600" fill="${isForecast ? '#F4A261' : '#64748b'}">${e.label}</text>`;
  }).join('');

  return `<!DOCTYPE html><html><head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>* { margin:0; padding:0; box-sizing:border-box; } body { background:transparent; } svg { width:100%; height:100%; }</style>
  </head><body>
  <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
    <defs>
      <linearGradient id="pastGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5B9BD5" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#5B9BD5" stop-opacity="0.04"/>
      </linearGradient>
      <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F4A261" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#F4A261" stop-opacity="0.04"/>
      </linearGradient>
    </defs>
    <line x1="${PAD_LEFT}" y1="${PAD_TOP}" x2="${PAD_LEFT}" y2="${PAD_TOP + chartH}" stroke="#cbd5e1" stroke-width="1"/>
    ${yLines.join('')}
    <polygon points="${pastArea}" fill="url(#pastGrad)"/>
    <polyline points="${pastPolyline}" fill="none" stroke="#5B9BD5" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <polygon points="${forecastArea}" fill="url(#forecastGrad)"/>
    <polyline points="${forecastPolyline}" fill="none" stroke="#F4A261" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    ${pastDots}
    ${forecastDots}
    ${xLabels}
  </svg>
  </body></html>`;
}

const chartHTML = buildChartHTML(CHART_CONFIG);

const forecastData = [
  { id: '1', magnitude: '3.8M', desc: 'Slightly stronger than recent average' },
  { id: '2', magnitude: '4.1M', desc: 'Moderate — above monthly average' },
  { id: '3', magnitude: '3.2M', desc: 'Mild activity expected' },
  { id: '4', magnitude: '4.6M', desc: 'Elevated seismic likelihood' },
  { id: '5', magnitude: '3.5M', desc: 'Near-average forecast' },
];

export default function HomePage({ onSwipeLeft }: { onSwipeLeft: () => void }) {
  const router = useRouter();
  const webViewRef = useRef<any>(null);
  const [activeForecast, setActiveForecast] = useState(0);
  const [is3DMap, setIs3DMap] = useState(false);
  const activeForecastRef = useRef(0);
  const forecastCardRef = useRef<any>(null);

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
    Poppins_900Black,
  });

  const handleSwipeDir = (dir: 'left' | 'right') => {
    const cur = activeForecastRef.current;
    if (dir === 'left' && cur < forecastData.length - 1) {
      activeForecastRef.current = cur + 1;
      setActiveForecast(cur + 1);
    } else if (dir === 'right' && cur > 0) {
      activeForecastRef.current = cur - 1;
      setActiveForecast(cur - 1);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 10 && Math.abs(gs.dx) > Math.abs(gs.dy),
      onPanResponderRelease: (_, gs) => {
        if (gs.dx < -30) handleSwipeDir('left');
        else if (gs.dx > 30) handleSwipeDir('right');
      },
    })
  ).current;

  const pagePanResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 20 && Math.abs(gs.dx) > Math.abs(gs.dy),
      onPanResponderRelease: (_, gs) => {
        if (gs.dx < -50) onSwipeLeft();
      },
    })
  ).current;

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = forecastCardRef.current;
    if (!node) return;
    const el: HTMLElement = (node as any)._nativeTag ? (findNodeHandle(node) as any) : node;
    let startX = 0;
    const onDown = (e: any) => { startX = e.touches ? e.touches[0].clientX : e.clientX; };
    const onUp = (e: any) => {
      const endX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
      if (endX - startX < -30) handleSwipeDir('left');
      else if (endX - startX > 30) handleSwipeDir('right');
    };
    el.addEventListener('mousedown', onDown); el.addEventListener('mouseup', onUp);
    el.addEventListener('touchstart', onDown); el.addEventListener('touchend', onUp);
    return () => {
      el.removeEventListener('mousedown', onDown); el.removeEventListener('mouseup', onUp);
      el.removeEventListener('touchstart', onDown); el.removeEventListener('touchend', onUp);
    };
  }, []);

  const handleRecenter = () => {
    if (Platform.OS === 'web') {
      const iframe = document.getElementById('mapFrame') as HTMLIFrameElement;
      iframe?.contentWindow?.postMessage('recenter', '*');
    } else {
      webViewRef.current?.injectJavaScript('recenterMap(); true;');
    }
  };

  const handleToggle3D = () => {
    setIs3DMap(value => !value);
    if (Platform.OS === 'web') {
      const iframe = document.getElementById('mapFrame') as HTMLIFrameElement;
      iframe?.contentWindow?.postMessage('toggle3d', '*');
    } else {
      webViewRef.current?.injectJavaScript('toggle3D(); true;');
    }
  };

  if (!fontsLoaded) return null;

  const current = forecastData[activeForecast];

  return (
    <LinearGradient
      colors={['#DDEEF5', '#6A96AE', '#4A7A94', '#2D5A72']}
      locations={[0.36, 0.68, 0.86, 1.0]}
      style={styles.gradientBg}
    >
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >

        {/* Map */}
        <View style={styles.mapContainer}>
          <MapViewer webViewRef={webViewRef} is3D={is3DMap} />
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              {icons.search ? (
                <Image source={icons.search} style={styles.iconSm} />
              ) : (
                <Text style={styles.searchIcon}>🔍</Text>
              )}
              <TextInput
                style={styles.searchInput}
                placeholder="Search the location"
                placeholderTextColor="#003658"
              />
            </View>
            <TouchableOpacity style={styles.settingsButton} onPress={() => router.push('/settings')}>
              {icons.settings ? (
                <Image source={icons.settings} style={styles.iconSm} />
              ) : (
                <Text style={styles.settingsIcon}>⚙️</Text>
              )}
            </TouchableOpacity>
          </View>
          <View style={styles.faultLines}>
            <Text style={styles.faultTitle}>Fault Lines</Text>
            <View style={styles.faultRow}>
              <View style={[styles.faultLine, { backgroundColor: '#ef4444' }]} />
              <Text style={styles.faultLabel}>Philippine Trench</Text>
            </View>
            <View style={styles.faultRow}>
              <View style={[styles.faultLine, { backgroundColor: '#f97316' }]} />
              <Text style={styles.faultLabel}>Mindanao Fault</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.plusButton} onPress={handleRecenter}>
            <Text style={styles.plusText}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.threeDButton, is3DMap && styles.threeDButtonActive]}
            onPress={handleToggle3D}
            accessibilityRole="button"
            accessibilityLabel="Toggle 3D map"
          >
            <Text style={[styles.threeDText, is3DMap && styles.threeDTextActive]}>3D</Text>
          </TouchableOpacity>
        </View>

        {/* Location */}
        <View style={styles.locationRow}>
          <View style={styles.locationBox}>
            <Text style={styles.locationLabel}>Current location</Text>
            <Text style={styles.locationName}>Surigao del Sur,{'\n'}Philippines</Text>
          </View>
          <View style={styles.lastEqBox}>
            <Text style={styles.lastEqLabel}>Last earthquake</Text>
            <Text style={styles.lastEqNumber}>12</Text>
            <Text style={styles.lastEqSub}>hours ago</Text>
          </View>
        </View>

        {/* PHIVOLCS */}
        <View style={styles.phivolcsBox}>
          <View style={styles.phivolcsAccent} />
          <View>
            <Text style={styles.phivolcsTitle}>PHIVOLCS</Text>
            <Text style={styles.phivolcsSub}>Last Updated 12 mins ago</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View ref={forecastCardRef} style={styles.forecastCard} {...panResponder.panHandlers}>
            <View style={styles.cardLabelRow}>
              {icons.forecast ? (
                <Image source={icons.forecast} style={styles.iconXs} />
              ) : (
                <Text style={styles.cardLabelIcon}>📈</Text>
              )}
              <Text style={styles.forecastCardLabel}>Forecast Magnitude</Text>
            </View>
            <Text style={styles.forecastCardMag}>{current.magnitude}</Text>
            <Text style={styles.forecastCardDesc}>{current.desc}</Text>
            <View style={styles.forecastDots}>
              {forecastData.map((_, i) => (
                <TouchableOpacity key={i} onPress={() => { activeForecastRef.current = i; setActiveForecast(i); }}>
                  <View style={[styles.forecastDot, i === activeForecast && styles.forecastDotActive]} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.eqMonthBox}>
            <View style={styles.cardLabelRow}>
              {icons.calendar ? (
                <Image source={icons.calendar} style={styles.iconXs} />
              ) : (
                <Text style={styles.cardLabelIcon}>📅</Text>
              )}
              <Text style={styles.statIcon}>Earthquakes this month</Text>
            </View>
            <Text style={styles.statNumber}>47</Text>
            <Text style={styles.statDesc}>Activity recorded this month</Text>
          </View>
        </View>

        {/* Chart */}
        <View style={styles.chartBox}>
          <View style={styles.cardLabelRow}>
            {icons.chart ? (
              <Image source={icons.chart} style={styles.iconXs} />
            ) : (
              <Text style={styles.cardLabelIcon}>📈</Text>
            )}
            <Text style={styles.chartTitle}>Next 5 Earthquake Event Magnitude Forecast</Text>
          </View>
          <View style={styles.chartArea}>
            {Platform.OS === 'web' ? (
              <iframe
                srcDoc={chartHTML}
                style={{ width: '100%', height: '100%', border: 'none', background: 'transparent' }}
                scrolling="no"
              />
            ) : (
              <WebView
                source={{ html: chartHTML }}
                style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
                scrollEnabled={false}
              />
            )}
          </View>
          <View style={styles.chartLegend}>
            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: '#5B9BD5' }]} />
              <Text style={styles.legendText}>Past Seismic Activity</Text>
            </View>
            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: '#F4A261' }]} />
              <Text style={styles.legendText}>Forecasted Magnitude</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  scroll: { flex: 1 },

  // ✅ Reusable icon sizes
  iconSm: { width: 18, height: 18, resizeMode: 'contain' },
  iconXs: { width: 14, height: 14, resizeMode: 'contain' },

  mapContainer: { width: '100%', height: 380, position: 'relative' },
  searchContainer: { position: 'absolute', top: 16, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', zIndex: 10, gap: 10 },
 searchBar: {
  flex: 1,
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: 'rgba(255,255,255,0.55)',
  borderRadius: 28,
  paddingHorizontal: 16,
  paddingVertical: 11,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.75)',
  gap: 8,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.25,
  shadowRadius: 4,
  elevation: 4,
},
  searchIcon: { fontSize: 15 },
  searchInput: { flex: 1, fontSize: 14, color: '#003658', fontFamily: fonts.medium },
 settingsButton: {
  width: 46,
  height: 46,
  borderRadius: 23,
  backgroundColor: 'rgba(255,255,255,0.55)',
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.75)',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.25,
  shadowRadius: 4,
  elevation: 4,
},
  settingsIcon: { fontSize: 20 },
 faultLines: {
  position: 'absolute',
  bottom: 12,
  left: 12,
  backgroundColor: 'rgba(255,255,255,0.55)',
  borderRadius: 10,
  padding: 10,
  zIndex: 10,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.75)',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.25,
  shadowRadius: 4,
  elevation: 4,
},
  faultTitle: { fontSize: 11, color: '#1a2a3a', marginBottom: 5, fontFamily: fonts.bold },
  faultRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  faultLine: { width: 22, height: 3, borderRadius: 2 },
  faultLabel: { fontSize: 10, color: '#334155', fontFamily: fonts.medium },
  plusButton: {
  position: 'absolute',
  right: 12,
  bottom: 12,
  width: 40,
  height: 40,
  borderRadius: 20,
  backgroundColor: 'rgba(255,255,255,0.60)',
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.80)',
  zIndex: 10,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.25,
  shadowRadius: 4,
  elevation: 4,
},
  plusText: { fontSize: 22, color: '#1a2a3a', lineHeight: 26, fontFamily: fonts.semiBold },
  threeDButton: {
    position: 'absolute',
    right: 12,
    bottom: 60,
    width: 40,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.60)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.80)',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  threeDButtonActive: { backgroundColor: '#2D5A72', borderColor: '#2D5A72' },
  threeDText: { fontSize: 12, color: '#1a2a3a', fontFamily: fonts.bold },
  threeDTextActive: { color: '#fff' },

  locationRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 16, gap: 12 },
  locationBox: { flex: 1 },
  locationLabel: { fontSize: 15, color: '#64748b', marginBottom: 4, fontFamily: fonts.medium },
  locationName: { fontSize: 25, color: '#0f2236', lineHeight: 40, fontFamily: fonts.bold },
  lastEqBox: { backgroundColor: 'rgba(255,255,255,0.70)', borderRadius: 14, padding: 12, alignItems: 'center', justifyContent: 'center', minWidth: 104, borderWidth: 1, marginBottom: 10, borderColor: 'rgba(255,255,255,0.85)' },
  lastEqLabel: { fontSize: 11, color: '#003658', marginBottom: 5, fontFamily: fonts.medium },
  lastEqNumber: { fontSize: 30, color: '#003658', fontFamily: fonts.bold },
  lastEqSub: { fontSize: 11, color: '#003658', fontFamily: fonts.medium },
  phivolcsBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.65)', marginHorizontal: 16, borderRadius: 14, padding: 14, gap: 12, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' },
  phivolcsAccent: { width: 4, height: 40, backgroundColor: '#2D5A72', borderRadius: 3 },
  phivolcsTitle: { fontSize: 16, color: '#0f2236', fontFamily: fonts.bold },
  phivolcsSub: { fontSize: 12, color: '#64748b', marginTop: 2, fontFamily: fonts.regular },
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 20 },
  forecastCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.65)', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' },
  cardLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 },
  cardLabelIcon: { fontSize: 11 },
  forecastCardLabel: { fontSize: 11, color: '#2D5A72', fontFamily: fonts.bold },
  forecastCardMag: { fontSize: 35, color: '#003658', marginVertical: 6, fontFamily: fonts.extraBold },
  forecastCardDesc: { fontSize: 11, color: '#003658', lineHeight: 15, fontFamily: fonts.regular },
  forecastDots: { flexDirection: 'row', gap: 5, marginTop: 10 },
  forecastDot: { width: 16, height: 4, borderRadius: 2, backgroundColor: 'rgba(0,0,0,0.12)' },
  forecastDotActive: { backgroundColor: '#2D5A72', width: 22 },
  eqMonthBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.65)', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)', gap: 4 },
  statIcon: { fontSize: 10, color: '#003658', fontFamily: fonts.medium, flex: 1 },
  statNumber: { fontSize: 35, color: '#003658', fontFamily: fonts.black },
  statDesc: { fontSize: 11, color: '#003658', lineHeight: 15, fontFamily: fonts.regular },
  chartBox: { backgroundColor: 'rgba(255,255,255,0.65)', marginHorizontal: 16, borderRadius: 14, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' },
  chartTitle: { fontSize: 12, color: '#003658', fontFamily: fonts.bold, flex: 1 },
  chartArea: { height: 175, borderRadius: 8, overflow: 'hidden', marginBottom: 12, marginTop: 10 },
  chartLegend: { flexDirection: 'row', gap: 16 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  legendText: { fontSize: 11, color: '#003658', fontFamily: fonts.medium },
});