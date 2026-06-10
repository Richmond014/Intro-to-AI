import { Platform } from 'react-native';

const mapHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body { margin: 0; padding: 0; }
    #map { width: 100%; height: 100vh; }
    .leaflet-control-attribution { display: none !important; }
    .leaflet-control-zoom { display: none !important; }

    /* Red pin marker */
    .red-pin {
      width: 0;
      height: 0;
      position: relative;
    }
    .red-pin::before {
      content: '';
      position: absolute;
      top: -28px;
      left: -11px;
      width: 22px;
      height: 22px;
      background: #ef4444;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2.5px solid #fff;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
    }
    .red-pin::after {
      content: '';
      position: absolute;
      top: -12px;
      left: -5px;
      width: 10px;
      height: 10px;
      background: rgba(239,68,68,0.25);
      border-radius: 50%;
      transform: translateX(-50%);
    }

    .popup-label {
      background: rgba(255,255,255,0.85);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,0.7);
      border-radius: 8px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 600;
      color: #1a2a3a;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    .leaflet-popup-content-wrapper {
      background: rgba(255,255,255,0.82) !important;
      backdrop-filter: blur(8px) !important;
      -webkit-backdrop-filter: blur(8px) !important;
      border: 1px solid rgba(255,255,255,0.75) !important;
      border-radius: 10px !important;
      box-shadow: 0 4px 16px rgba(0,0,0,0.18) !important;
      padding: 0 !important;
    }
    .leaflet-popup-content {
      margin: 6px 12px !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      color: #1a2a3a !important;
    }
    .leaflet-popup-tip {
      background: rgba(255,255,255,0.82) !important;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var centerLat = 9.0;
    var centerLng = 125.8;
    var defaultZoom = 7;

    var map = L.map('map', {
      zoomControl: false,
      attributionControl: false
    }).setView([centerLat, centerLng], defaultZoom);

    L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: ''
    }).addTo(map);

    // Philippine Trench
    L.polyline([
      [18.5, 127.5],[15.0, 127.0],[12.0, 126.5],
      [9.0, 126.8],[6.5, 126.5],[4.5, 127.0]
    ], { color: '#ef4444', weight: 2.5, opacity: 0.9 }).addTo(map);

    // Mindanao Fault
    L.polyline([
      [9.5, 125.5],[8.5, 124.5],[7.5, 123.5],[6.5, 122.5]
    ], { color: '#f97316', weight: 2.5, dashArray: '7,5', opacity: 0.9 }).addTo(map);

    // Red custom pin marker
    var redPinIcon = L.divIcon({
      className: 'red-pin',
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      popupAnchor: [0, -32],
    });

    L.marker([9.8, 125.5], { icon: redPinIcon })
      .addTo(map)
      .bindPopup('Recent Earthquake')
      .openPopup();

    // Municipality labels
    var labelIcon = function(name) {
      return L.divIcon({
        className: '',
        html: '<div style="font-size:10px;color:#1a2a3a;font-family:Arial;font-weight:600;white-space:nowrap;text-shadow:1px 1px 3px rgba(255,255,255,0.9),-1px -1px 3px rgba(255,255,255,0.9),1px -1px 3px rgba(255,255,255,0.9),-1px 1px 3px rgba(255,255,255,0.9);">' + name + '</div>',
        iconSize: [80, 16],
        iconAnchor: [40, 8],
      });
    };

    var municipalities = [
      { name: 'Carrascal', lat: 9.86, lng: 125.95 },
      { name: 'Lanuza', lat: 9.21, lng: 126.03 },
      { name: 'Cortes', lat: 9.28, lng: 125.98 },
      { name: 'Tandag', lat: 9.08, lng: 126.20 },
      { name: 'San Miguel', lat: 9.01, lng: 125.98 },
      { name: 'Marihatag', lat: 8.79, lng: 126.31 },
      { name: 'Lianga', lat: 8.63, lng: 126.09 },
      { name: 'Barobo', lat: 8.53, lng: 126.15 },
      { name: 'Hinatuan', lat: 8.37, lng: 126.33 },
      { name: 'Bislig', lat: 8.21, lng: 126.32 },
      { name: 'Cagwait', lat: 8.85, lng: 126.20 },
      { name: 'Cantilan', lat: 9.34, lng: 125.99 },
      { name: 'Carmen', lat: 9.48, lng: 125.96 },
      { name: 'Lingig', lat: 8.05, lng: 126.42 },
      { name: 'Madrid', lat: 8.47, lng: 126.08 },
      { name: 'Tagbina', lat: 8.47, lng: 126.18 },
      { name: 'Tago', lat: 9.02, lng: 126.02 },
    ];

    municipalities.forEach(function(m) {
      L.marker([m.lat, m.lng], { icon: labelIcon(m.name) }).addTo(map);
    });

    function recenterMap() {
      map.setView([centerLat, centerLng], defaultZoom);
    }

    // Listen for recenter message from parent (web only)
    window.addEventListener('message', function(e) {
      if (e.data === 'recenter') recenterMap();
    });
  </script>
</body>
</html>
`;

if (Platform.OS === 'web') {
  const { View } = require('react-native');

  module.exports = function MapViewer({ mapRef }: any) {
    return (
      <View style={{ width: '100%', height: '100%' }}>
        <iframe
          id="mapFrame"
          srcDoc={mapHTML}
          style={{ width: '100%', height: '100%', border: 'none' }}
        />
      </View>
    );
  };
} else {
  const { View } = require('react-native');
  const { WebView } = require('react-native-webview');

  module.exports = function MapViewer({ webViewRef }: any) {
    return (
      <View style={{ width: '100%', height: '100%' }}>
        <WebView
          ref={webViewRef}
          source={{ html: mapHTML }}
          style={{ width: '100%', height: '100%' }}
          scrollEnabled={false}
        />
      </View>
    );
  };
}