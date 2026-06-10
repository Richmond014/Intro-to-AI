import { Platform } from 'react-native';

// Only load MapView on native, not web
if (Platform.OS === 'web') {
  const { View, Text, StyleSheet } = require('react-native');
  module.exports = function MapPlaceholder({ style }: any) {
    return (
      <View style={[style, { backgroundColor: '#b0c4d8', alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: '#1a2a3a', fontSize: 16 }}>🗺️ Map (Mobile Only)</Text>
      </View>
    );
  };
} else {
  module.exports = require('react-native-maps').default;
}