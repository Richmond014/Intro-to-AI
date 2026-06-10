import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';

const fonts = {
  regular:  'Poppins_400Regular',
  medium:   'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
  bold:     'Poppins_700Bold',
};

const icons = {
  notification: require('../../assets/notification.png'),
  permission:   require('../../assets/protection.png'),
  location:     require('../../assets/location.png'),
  emergency:    require('../../assets/contacts.png'),
  checklist:    require('../../assets/shield.png'),
  faq:          require('../../assets/faq.png'),
  terms:        require('../../assets/paper.png'),
  guidelines:   require('../../assets/shield.png'),
};

const fallback = {
  notification: '🔔',
  permission:   '🛡️',
  location:     '📍',
  emergency:    '👤',
  checklist:    '✅',
  faq:          '❓',
  terms:        '📄',
  guidelines:   '🛡️',
};

function SettingIcon({ name }: { name: keyof typeof icons }) {
  if (icons[name]) {
    return <Image source={icons[name]!} style={styles.settingIconImg} />;
  }
  return <Text style={styles.settingIcon}>{fallback[name]}</Text>;
}

export default function Settings() {
  const router = useRouter();
  const [alertType, setAlertType] = useState<'sound' | 'vibration'>('sound');
  const [doNotDisturb, setDoNotDisturb] = useState(false);

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) return null;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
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
            <Text style={styles.headerTitle}>Settings</Text>
          </View>
          <View style={styles.headerDivider} />

          {/* ACCOUNT */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>ACCOUNT</Text>
          </View>
          <View style={styles.sectionBox}>
            <View style={styles.settingItem}>
              <SettingIcon name="notification" />
              <Text style={styles.settingLabel}>Notification preference</Text>
            </View>
            <View style={styles.subItem}>
              <Text style={styles.subLabel}>Alert type</Text>
              <View style={styles.toggleGroup}>
                <TouchableOpacity
                  style={[styles.toggleBtn, alertType === 'sound' && styles.toggleBtnActive]}
                  onPress={() => setAlertType('sound')}
                >
                  <Text style={[styles.toggleText, alertType === 'sound' && styles.toggleTextActive]}>Sound</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, alertType === 'vibration' && styles.toggleBtnActive]}
                  onPress={() => setAlertType('vibration')}
                >
                  <Text style={[styles.toggleText, alertType === 'vibration' && styles.toggleTextActive]}>Vibration</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.subItem}>
              <Text style={styles.subLabel}>Do not disturb</Text>
              <Switch
                value={doNotDisturb}
                onValueChange={setDoNotDisturb}
                trackColor={{ false: '#cbd5e1', true: '#003658' }}
                thumbColor="#fff"
              />
            </View>
          </View>

          {/* PRIVACY & SECURITY */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>PRIVACY & SECURITY</Text>
          </View>
          <View style={styles.sectionBox}>
            <TouchableOpacity style={styles.settingItem}>
              <SettingIcon name="permission" />
              <Text style={styles.settingLabel}>Manage App Permission</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.settingItem}>
              <SettingIcon name="location" />
              <Text style={styles.settingLabel}>Location</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>

          {/* SAFETY */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>SAFETY</Text>
          </View>
          <View style={styles.sectionBox}>
            <TouchableOpacity
              style={styles.settingItem}
              onPress={() => router.push('/EmergencyContacts')}
            >
              <SettingIcon name="emergency" />
              <Text style={styles.settingLabel}>Emergency Contacts</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.settingItem}>
              <SettingIcon name="checklist" />
              <Text style={styles.settingLabel}>Safety checklist</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>

          {/* GENERAL */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>GENERAL</Text>
          </View>
          <View style={styles.sectionBox}>
            <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/faq')}>
              <SettingIcon name="faq" />
              <Text style={styles.settingLabel}>FAQs</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.settingItem}>
              <SettingIcon name="terms" />
              <Text style={styles.settingLabel}>Terms & Conditions</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.settingItem}>
              <SettingIcon name="guidelines" />
              <Text style={styles.settingLabel}>Community Safety Guidelines</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>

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
    backgroundColor: '#003658',
  },
  phone: {
    width: 390,
    height: 844,
    backgroundColor: '#eef2f6',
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
  },
  backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  backArrow: { fontSize: 28, color: '#003658', fontFamily: fonts.bold, lineHeight: 32 },
  headerTitle: { fontSize: 24, color: '#003658', fontFamily: fonts.bold },
  headerDivider: {
    height: 1,
    backgroundColor: '#c8d4de',
    marginHorizontal: 16,
    marginBottom: 8,
  },

  sectionHeader: {
    backgroundColor: '#003658',
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  sectionTitle: { fontSize: 11, fontFamily: fonts.bold, color: '#fff', letterSpacing: 1.2 },

  sectionBox: { backgroundColor: '#fff', marginBottom: 14, paddingHorizontal: 16 },

  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  settingIcon:    { fontSize: 18, width: 26, textAlign: 'center' },
  settingIconImg: { width: 24, height: 24, resizeMode: 'contain' },
  settingLabel: { fontSize: 14, color: '#0f2236', fontFamily: fonts.medium, flex: 1 },
  chevron: { fontSize: 20, color: '#94a3b8' },
  divider: { height: 1, backgroundColor: '#eef2f6', marginLeft: 38 },

  subItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    paddingLeft: 38,
    paddingRight: 4,
    borderTopWidth: 1,
    borderTopColor: '#eef2f6',
  },
  subLabel: { fontSize: 13, color: '#64748b', fontFamily: fonts.regular },

  toggleGroup: {
    flexDirection: 'row',
    borderWidth: 1.5,
    borderColor: '#003658',
    borderRadius: 6,
    overflow: 'hidden',
  },
  toggleBtn: { paddingHorizontal: 14, paddingVertical: 5, backgroundColor: '#fff' },
  toggleBtnActive: { backgroundColor: '#003658' },
  toggleText: { fontSize: 12, color: '#003658', fontFamily: fonts.semiBold },
  toggleTextActive: { color: '#fff' },
});