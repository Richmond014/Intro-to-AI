import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Linking, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';

const fonts = {
  regular:  'Poppins_400Regular',
  medium:   'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
  bold:     'Poppins_700Bold',
};

const contactIcons = {
  phivolcs: require('../../assets/building.png'),
  ndrrmc:   require('../../assets/whiteShield.png'),
  pnp:      require('../../assets/badge.png'),
  redcross: require('../../assets/heart.png'),
  doh:      require('../../assets/hospital.png'),
  bfp:      require('../../assets/fire.png'),
  search:   require('../../assets/search.png'),
};

const contacts = [
  {
    category: 'Government Agencies',
    items: [
      { key: 'phivolcs', name: 'Philippine Institute of Volcanology and Seismology', number: '(02) 8426-1488', emoji: '🏛️', bg: '#18A0FB' },
      { key: 'ndrrmc',   name: 'NDRRMC',  number: '911 / (02) 8911-5061', emoji: '🛡️', bg: '#18A0FB' },
      { key: 'pnp',      name: 'PNP',     number: '117 / (02) 8722-0650', emoji: '🛡️', bg: '#18A0FB' },
    ],
  },
  {
    category: 'Medical & Relief',
    items: [
      { key: 'redcross', name: 'Philippine Red Cross', number: '143',            emoji: '❤️', bg: '#fee2e2' },
      { key: 'doh',      name: 'DOH',                  number: '(02) 8651-7800', emoji: '🏥', bg: '#ffedd5' },
    ],
  },
  {
    category: 'Fire & Rescue',
    items: [
      { key: 'bfp', name: 'Bureau of Fire Protection', number: '160', emoji: '🔥', bg: '#fef9c3' },
    ],
  },
];

export default function EmergencyContacts() {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) return null;

  const filtered = contacts.map(section => ({
    ...section,
    items: section.items.filter(item =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.number.includes(search)
    ),
  })).filter(section => section.items.length > 0);

  const handleCall = (number: string) => {
    const clean = number.split('/')[0].trim().replace(/[^0-9]/g, '');
    Linking.openURL(`tel:${clean}`);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/settings');
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.phone}>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
              <Text style={styles.backArrow}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Emergency Contacts</Text>
          </View>
          <View style={styles.headerDivider} />

          {/* Search */}
          <View style={styles.searchBox}>
            <Image source={contactIcons.search} style={styles.searchIconImg} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search contacts"
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {/* Contact Sections */}
          {filtered.map((section, si) => (
            <View key={si} style={styles.section}>
              <Text style={styles.categoryLabel}>{section.category}</Text>
              {section.items.map((item, ii) => (
                <TouchableOpacity
                  key={ii}
                  style={styles.contactCard}
                  onPress={() => handleCall(item.number)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.iconBox, { backgroundColor: item.bg }]}>
                    {contactIcons[item.key as keyof typeof contactIcons] ? (
                      <Image
                        source={contactIcons[item.key as keyof typeof contactIcons]}
                        style={styles.iconImg}
                      />
                    ) : (
                      <Text style={styles.iconEmoji}>{item.emoji}</Text>
                    )}
                  </View>
                  <View style={styles.contactInfo}>
                    <Text style={styles.contactName}>{item.name}</Text>
                    <Text style={styles.contactNumber}>{item.number}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ))}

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
    
  },
  phone: {
    width: 390,
    height: 844,
    backgroundColor: '#f1f5f9',
    overflow: 'hidden',
    borderRadius: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 20,
  },
  scroll: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 14,
    gap: 4,
    backgroundColor: '#f1f5f9',
  },
  backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  backArrow: { fontSize: 28, color: '#003658', fontFamily: fonts.bold, lineHeight: 32 },
  headerTitle: { fontSize: 24, color: '#003658', fontFamily: fonts.bold },
  headerDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 16,
    marginBottom: 16,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#003658',
    marginHorizontal: 16,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
    marginBottom: 20,
  },
  searchIconImg: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
    tintColor: '#fff',
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#fff',
    fontFamily: fonts.medium,
  },

  section: { marginBottom: 4, paddingHorizontal: 16 },
  categoryLabel: {
    fontSize: 12,
    color: '#003658',
    fontFamily: fonts.semiBold,
    marginBottom: 8,
    marginLeft: 2,
  },

  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconImg: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
  iconEmoji: { fontSize: 24 },

  contactInfo: { flex: 1 },
  contactName:   { fontSize: 13, color: '#0f2236', fontFamily: fonts.bold, marginBottom: 3 },
  contactNumber: { fontSize: 12, color: '#64748b', fontFamily: fonts.medium },
});