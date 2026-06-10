import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, PanResponder, Image, TextInput } from 'react-native';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold, Poppins_800ExtraBold } from '@expo-google-fonts/poppins';
import { LinearGradient } from 'expo-linear-gradient';

const earthquakes = [
  { mag: 5.1, place: 'Marihatag', dist: '28 km away', time: '6h ago',  date: '14 May 2026', time2: '03:44 PM', depth: '12 km' },
  { mag: 2.1, place: 'Lianga',    dist: '28 km away', time: '6h ago',  date: '14 May 2026', time2: '02:30 PM', depth: '12 km' },
  { mag: 3.3, place: 'Barobo',    dist: '28 km away', time: '6h ago',  date: '14 May 2026', time2: '02:12 PM', depth: '12 km' },
  { mag: 5.1, place: 'San Miguel',dist: '28 km away', time: '6h ago',  date: '14 May 2026', time2: '01:39 PM', depth: '12 km' },
  { mag: 4.2, place: 'Tandag',    dist: '15 km away', time: '8h ago',  date: '14 May 2026', time2: '01:10 PM', depth: '10 km' },
  { mag: 2.1, place: 'Lianga',    dist: '28 km away', time: '9h ago',  date: '14 May 2026', time2: '12:30 PM', depth: '12 km' },
  { mag: 3.3, place: 'Barobo',    dist: '28 km away', time: '10h ago', date: '14 May 2026', time2: '11:12 AM', depth: '12 km' },
];

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const yearList = Array.from({ length: 127 }, (_, i) => 2026 - i);

const fonts = {
  regular:   'Poppins_400Regular',
  medium:    'Poppins_500Medium',
  semiBold:  'Poppins_600SemiBold',
  bold:      'Poppins_700Bold',
  extraBold: 'Poppins_800ExtraBold',
};

const icons = {
  clock:    require('../../assets/clock.png'),
  calendar: require('../../assets/month.png'),
  location: null,
};

export default function ActivityPage({ onSwipeRight }: { onSwipeRight: () => void }) {
  const [activeMonth, setActiveMonth] = useState(4);
  const [activeYear, setActiveYear] = useState(2026);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [tempYear, setTempYear] = useState(2026);
  const [isEditing, setIsEditing] = useState(false);
  const [yearInput, setYearInput] = useState('');

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  const pagePanResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 20 && Math.abs(gs.dx) > Math.abs(gs.dy),
    onPanResponderRelease: (_, gs) => {
      if (gs.dx > 50) onSwipeRight();
    },
  });

  const handleConfirmYear = () => {
    setActiveYear(tempYear);
    setShowYearPicker(false);
    setIsEditing(false);
    setYearInput('');
  };

  const handleYearInput = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setYearInput(cleaned);
    if (cleaned.length === 4) {
      const parsed = parseInt(cleaned);
      if (parsed >= 1900 && parsed <= 2026) {
        setTempYear(parsed);
      }
    }
  };

  const handleYearTap = () => {
    setIsEditing(true);
    setYearInput('');
  };

  const handleYearBlur = () => {
    if (yearInput.length === 0) {
      setIsEditing(false);
    }
  };

  const filteredYears = yearInput.length > 0
    ? yearList.filter(y => y.toString().includes(yearInput))
    : yearList;

  if (!fontsLoaded) return null;

  return (
    <LinearGradient
      colors={['#DDEEF5', '#6A96AE', '#4A7A94', '#2D5A72']}
      locations={[0.36, 0.68, 0.86, 1.0]}
      style={styles.gradientBg}
    >
      <View style={styles.container}>

        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          {...(Platform.OS !== 'web' ? pagePanResponder.panHandlers : {})}
        >

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              {icons.clock ? (
                <Image source={icons.clock} style={styles.iconSm} />
              ) : (
                <Text style={styles.headerIcon}>🕐</Text>
              )}
              <Text style={styles.headerTitle}>Recent Nearby Activity</Text>
            </View>
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>{earthquakes.length} events</Text>
            </View>
          </View>

          {/* Month Title */}
          <View style={styles.monthTitleRow}>
            <View style={styles.monthTitleLine} />
            <Text style={styles.monthTitle}>{months[activeMonth].toUpperCase()} {activeYear}</Text>
            <View style={styles.monthTitleLine} />
          </View>

          {/* Earthquake List */}
          {earthquakes.map((eq, i) => (
            <View key={i} style={styles.eqCard}>
              <View style={styles.eqMagBox}>
                <Text style={styles.eqMag}>{eq.mag.toFixed(1)}</Text>
              </View>
              <View style={styles.eqInfo}>
                <Text style={styles.eqPlace}>{eq.place}</Text>
                <View style={styles.eqMetaRow}>
                  {icons.location ? (
                    <Image source={icons.location} style={styles.iconXs} />
                  ) : (
                    <Text style={styles.eqMetaIcon}>📍</Text>
                  )}
                  <Text style={styles.eqDist}>{eq.dist}</Text>
                  <Text style={styles.eqMetaSep}>·</Text>
                  {icons.clock ? (
                    <Image source={icons.clock} style={styles.iconXs} />
                  ) : (
                    <Text style={styles.eqMetaIcon}>⏱</Text>
                  )}
                  <Text style={styles.eqDist}>{eq.time}</Text>
                </View>
                <Text style={styles.eqDepth}>Depth {eq.depth}</Text>
              </View>
              <View style={styles.eqRight}>
                <Text style={styles.eqDate}>{eq.date}</Text>
                <Text style={styles.eqTime}>{eq.time2}</Text>
              </View>
            </View>
          ))}

          {/* Month Browser */}
          <View style={styles.monthBrowser}>
            <View style={styles.monthBrowserHeader}>
              {icons.calendar ? (
                <Image source={icons.calendar} style={styles.iconSm} />
              ) : (
                <Text style={styles.monthBrowserIcon}>📅</Text>
              )}
              <Text style={styles.monthBrowserLabel}>Browse by month</Text>
            </View>

            {/* Year Row */}
            <View style={styles.yearRow}>
              <TouchableOpacity
                onPress={() => setActiveYear(y => Math.max(1900, y - 1))}
                style={styles.yearArrowBtn}
              >
                <Text style={styles.yearArrow}>‹</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => { setTempYear(activeYear); setYearInput(''); setIsEditing(false); setShowYearPicker(true); }}
                style={styles.yearTouchable}
              >
                <Text style={styles.yearText}>{activeYear}</Text>
                <Text style={styles.yearDropIcon}>▾</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setActiveYear(y => Math.min(2026, y + 1))}
                style={styles.yearArrowBtn}
              >
                <Text style={styles.yearArrow}>›</Text>
              </TouchableOpacity>
            </View>

            {/* Month Grid */}
            <View style={styles.monthGrid}>
              {months.map((m, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.monthBtn, i === activeMonth && styles.monthBtnActive]}
                  onPress={() => setActiveMonth(i)}
                >
                  <Text style={[styles.monthBtnText, i === activeMonth && styles.monthBtnTextActive]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={{ height: 24 }} />
        </ScrollView>

        {/* Year Picker Inline Overlay */}
        {showYearPicker && (
          <View style={styles.overlayContainer}>
            <TouchableOpacity
              style={styles.overlayBg}
              onPress={() => { setShowYearPicker(false); setIsEditing(false); setYearInput(''); }}
            />
            <View style={styles.yearPickerBox}>

              {/* Header */}
              <View style={styles.yearPickerHeader}>
                <TouchableOpacity onPress={() => { setShowYearPicker(false); setIsEditing(false); setYearInput(''); }}>
                  <Text style={styles.yearPickerCancel}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.yearPickerTitle}>Select Year</Text>
                <TouchableOpacity onPress={handleConfirmYear}>
                  <Text style={styles.yearPickerConfirm}>Done</Text>
                </TouchableOpacity>
              </View>

              {/* Selected Year — tap to type */}
              <View style={styles.selectedYearDisplay}>
                {isEditing ? (
                  <TextInput
                    style={styles.selectedYearInput}
                    placeholder=""
                    placeholderTextColor="#94a3b8"
                    keyboardType="numeric"
                    maxLength={4}
                    value={yearInput}
                    onChangeText={handleYearInput}
                    onBlur={handleYearBlur}
                    autoFocus
                    textAlign="center"
                  />
                ) : (
                  <TouchableOpacity onPress={handleYearTap}>
                    <Text style={styles.selectedYearText}>{tempYear}</Text>
                  </TouchableOpacity>
                )}
                <Text style={styles.selectedYearHint}>
                  {isEditing ? 'Type a year between 1900–2026' : 'Tap to type a year'}
                </Text>
              </View>

              {/* Year List */}
              <ScrollView style={styles.yearScrollList} showsVerticalScrollIndicator={false}>
                {filteredYears.length === 0 ? (
                  <View style={styles.noResultsBox}>
                    <Text style={styles.noResultsText}>No year found for "{yearInput}"</Text>
                  </View>
                ) : (
                  filteredYears.map(y => (
                    <TouchableOpacity
                      key={y}
                      style={[styles.yearItem, y === tempYear && styles.yearItemActive]}
                      onPress={() => { setTempYear(y); setIsEditing(false); setYearInput(''); }}
                    >
                      <View style={styles.yearRadioRow}>
                        <View style={[styles.yearRadio, y === tempYear && styles.yearRadioActive]}>
                          {y === tempYear && <View style={styles.yearRadioDot} />}
                        </View>
                        <Text style={[styles.yearItemText, y === tempYear && styles.yearItemTextActive]}>{y}</Text>
                        {y === tempYear && <Text style={styles.yearCheckmark}>✓</Text>}
                      </View>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>

            </View>
          </View>
        )}

      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  container: { flex: 1 },
  scroll: { flex: 1 },

  iconSm: { width: 18, height: 18, resizeMode: 'contain' },
  iconXs: { width: 12, height: 12, resizeMode: 'contain' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerIcon: { fontSize: 16 },
  headerTitle: { fontSize: 16, color: '#003658', fontFamily: fonts.bold },
  headerBadge: {
    backgroundColor: '#003658',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  headerBadgeText: { fontSize: 11, color: '#fff', fontFamily: fonts.semiBold },

  monthTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 12,
    gap: 20,
  },
  monthTitleLine: { flex: 1, height: 1, backgroundColor: 'rgba(0,0,0,0.1)' },
  monthTitle: { fontSize: 13, color: '#003658', letterSpacing: 2, fontFamily: fonts.extraBold },

  eqCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.75)',
    marginHorizontal: 16,
    marginBottom: 13,
    borderRadius: 14,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.90)',
    shadowColor: '#003658',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  eqMagBox: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#003658',
  },
  eqMag: { fontSize: 18, color: '#fff', fontFamily: fonts.extraBold },
  eqInfo: { flex: 1 },
  eqPlace: { fontSize: 14, color: '#0f2236', marginBottom: 3, fontFamily: fonts.bold },
  eqMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  eqMetaIcon: { fontSize: 11 },
  eqMetaSep: { fontSize: 11, color: '#64748b' },
  eqDist: { fontSize: 11, color: '#64748b', fontFamily: fonts.regular },
  eqDepth: { fontSize: 11, color: '#64748b', fontFamily: fonts.regular },
  eqRight: { alignItems: 'flex-end' },
  eqDate: { fontSize: 10, color: '#64748b', fontFamily: fonts.medium },
  eqTime: { fontSize: 11, color: '#0f2236', marginTop: 2, fontFamily: fonts.bold },

  monthBrowser: {
    backgroundColor: 'rgba(255,255,255,0.65)',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.90)',
    shadowColor: '#1a3a52',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  monthBrowserHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  monthBrowserIcon: { fontSize: 16 },
  monthBrowserLabel: { fontSize: 13, color: '#003658', fontFamily: fonts.bold },

  yearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 16,
  },
  yearArrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  yearArrow: { fontSize: 22, color: '#003658', fontFamily: fonts.bold },
  yearTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  yearText: { fontSize: 18, color: '#003658', fontFamily: fonts.bold },
  yearDropIcon: { fontSize: 12, color: '#64748b', fontFamily: fonts.regular },

  monthGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  monthBtn: {
    width: '22%',
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  monthBtnActive: { backgroundColor: '#003658' },
  monthBtnText: { fontSize: 13, color: '#003658', fontFamily: fonts.medium },
  monthBtnTextActive: { color: '#fff', fontFamily: fonts.bold },

  overlayContainer: {
  position: 'absolute',
  top: 0, left: 0, right: 0, bottom: 0,
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 100,
},
overlayBg: {
  position: 'absolute',
  top: 0, left: 0, right: 0, bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.5)',
},
yearPickerBox: {
  backgroundColor: '#fff',
  borderRadius: 20,
  width: '85%',
  maxHeight: '60%',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.25,
  shadowRadius: 20,
  elevation: 10,
},
yearPickerHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: 20,
  paddingVertical: 14,
  borderBottomWidth: 1,
  borderBottomColor: 'rgba(0,0,0,0.06)',
},
yearPickerCancel: { fontSize: 13, color: '#94a3b8', fontFamily: fonts.medium },
yearPickerTitle: { fontSize: 15, color: '#0f2236', fontFamily: fonts.bold },
yearPickerConfirm: { fontSize: 13, color: '#003658', fontFamily: fonts.bold },
selectedYearDisplay: {
  alignItems: 'center',
  paddingVertical: 10,
  paddingHorizontal: 20,
  backgroundColor: '#f0f9ff',
  marginHorizontal: 16,
  marginVertical: 10,
  borderRadius: 10,
  gap: 4,
},
selectedYearText: {
  fontSize: 26,
  color: '#003658',
  letterSpacing: 2,
  fontFamily: fonts.extraBold,
},
selectedYearInput: {
  fontSize: 26,
  color: '#003658',
  letterSpacing: 2,
  fontFamily: fonts.extraBold,
  borderBottomWidth: 2,
  borderBottomColor: '#003658',
  width: 120,
  paddingBottom: 2,
  textAlign: 'center',
},
selectedYearHint: {
  fontSize: 10,
  color: '#94a3b8',
  fontFamily: fonts.regular,
},
yearScrollList: { maxHeight: 180, paddingHorizontal: 16 },
yearItem: {
  paddingVertical: 10,
  paddingHorizontal: 8,
  borderBottomWidth: 1,
  borderBottomColor: 'rgba(0,0,0,0.04)',
},
yearItemActive: { backgroundColor: '#f0f9ff', borderRadius: 8 },
yearRadioRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
yearRadio: {
  width: 18,
  height: 18,
  borderRadius: 9,
  borderWidth: 2,
  borderColor: '#cbd5e1',
  alignItems: 'center',
  justifyContent: 'center',
},
yearRadioActive: { borderColor: '#003658' },
yearRadioDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#003658' },
yearItemText: { fontSize: 14, color: '#64748b', flex: 1, fontFamily: fonts.medium },
yearItemTextActive: { color: '#003658', fontFamily: fonts.bold },
yearCheckmark: { fontSize: 14, color: '#003658', fontFamily: fonts.bold },
noResultsBox: { paddingVertical: 16, alignItems: 'center' },
noResultsText: { fontSize: 12, color: '#94a3b8', fontFamily: fonts.regular },
});