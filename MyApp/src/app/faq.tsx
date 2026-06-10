import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

const faqs = [
  {
    category: 'General',
    items: [
      {
        q: 'What is this app for?',
        a: 'This app helps you monitor earthquake activity in your area. It shows real-time seismic data, forecasts upcoming earthquake magnitudes, and provides safety guidelines to help you stay prepared before, during, and after an earthquake.',
      },
      {
        q: 'What data source does this app use?',
        a: 'This app combines data from four trusted sources to give you the most accurate earthquake information: PHIVOLCS — the official Philippine agency that monitors local earthquake and volcanic activity USGS — a US-based agency that tracks earthquake activity worldwide in real time ISC — an international body that maintains a comprehensive global earthquake catalog GADM — provides the boundary and spatial data used for mapping earthquake locations accurately',
      },
    ],
  },
  {
    category: 'Earthquake Data',
    items: [
      {
        q: 'How is the forecast magnitude calculated?',
        a: 'The forecast magnitude is calculated using machine learning models trained on historical seismic data. It analyzes patterns such as the time between events, rolling mean magnitude, seismic energy release, and earthquake frequency to predict the magnitude of the next earthquake events.',
      },
    ],
  },
  {
    category: 'Map & Location',
    items: [
      {
        q: 'What are the fault lines shown on the map?',
        a: 'The map displays the major fault lines near Surigao del Sur, which include: Philippine Trench — one of the deepest trenches in the world located east of the Philippines, known for generating strong earthquakes Mindanao Fault — an active fault system that runs through Mindanao, which directly affects seismic activity in Surigao del Sur',
      },
      {
        q: 'Does this app work in the Philippines only?',
        a: 'This app is specifically designed for Surigao del Sur, Philippines. It focuses on monitoring local seismic activity in the area, providing accurate and relevant earthquake information for users within that region.',
      },
    ],
  },
  {
    category: 'Emergency',
    items: [
      {
        q: 'Where can I find emergency hotlines?',
        a: 'You can find the list of emergency contact numbers under the Settings section of the app. Tap on Emergency Hotline to view the contact details of agencies such as PHIVOLCS, NDRRMC, Philippine Red Cross, and more that you can call during and after an earthquake.',
      },
    ],
  },
];

export default function FAQ() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [openItem, setOpenItem] = useState<string | null>(null);

  const filtered = faqs.map(section => ({
    ...section,
    items: section.items.filter(item =>
      item.q.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(section => section.items.length > 0);

  const toggleItem = (key: string) => {
    setOpenItem(prev => prev === key ? null : key);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.phone}>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Text style={styles.backArrow}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>FAQs</Text>
          </View>

          {/* Search */}
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search question"
              placeholderTextColor="#94a3b8"
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {/* FAQ List */}
          {filtered.map((section, si) => (
            <View key={si}>
              <Text style={styles.categoryLabel}>{section.category}</Text>
              {section.items.map((item, ii) => {
                const key = `${si}-${ii}`;
                const isOpen = openItem === key;
                return (
                  <TouchableOpacity
                    key={ii}
                    style={[styles.faqItem, isOpen && styles.faqItemOpen]}
                    onPress={() => toggleItem(key)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.faqRow}>
                      <Text style={[styles.faqQuestion, isOpen && styles.faqQuestionOpen]}>
                        {item.q}
                      </Text>
                      <Text style={[styles.faqChevron, isOpen && styles.faqChevronOpen]}>
                        {isOpen ? '−' : '∨'}
                      </Text>
                    </View>
                    {isOpen && (
                      <Text style={styles.faqAnswer}>{item.a}</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}

          {filtered.length === 0 && (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No results found for "{search}"</Text>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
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
    backgroundColor: '#f0f4f8',
    overflow: 'hidden',
    borderRadius: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 20,
  },
  scroll: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
    gap: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: { fontSize: 28, color: '#003658', fontWeight: '700' },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#003658' },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#003658',
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#fff',
  },

  // Category
  categoryLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    marginHorizontal: 16,
    marginBottom: 8,
    marginTop: 4,
  },

  // FAQ Items
  faqItem: {
    backgroundColor: '#003658',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  faqItemOpen: {
    backgroundColor: '#003658',
  },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  faqQuestion: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '500',
    flex: 1,
    lineHeight: 18,
  },
  faqQuestionOpen: {
    fontWeight: '700',
  },
  faqChevron: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '700',
  },
  faqChevronOpen: {
    color: '#fff',
  },
  faqAnswer: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 18,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
  },

  // Empty
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#94a3b8',
  },
});