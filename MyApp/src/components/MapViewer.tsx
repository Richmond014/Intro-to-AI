import { Platform, View } from 'react-native';
import { useEffect, useRef } from 'react';

const mapTilerKey = process.env.EXPO_PUBLIC_MAPTILER_KEY ?? '';
const MANILA_CENTER: [number, number] = [120.9842, 14.5995];
const MANILA_BOUNDS: [[number, number], [number, number]] = [[120.78, 14.35], [121.22, 14.85]];
const MANILA_FOCUS_AREA = {
	type: 'Feature' as const,
	properties: { name: 'Manila evacuation planning area' },
	geometry: {
		type: 'Polygon' as const,
		coordinates: [[[120.78, 14.35], [121.22, 14.35], [121.22, 14.85], [120.78, 14.85], [120.78, 14.35]]],
	},
};
const mapHTML = `
<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" />
<script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<style>
html,body,#map{width:100%;height:100%;margin:0;overflow:hidden}.maplibregl-ctrl{display:none}.pin{width:18px;height:18px;border-radius:50% 50% 50% 0;background:#ef4444;border:3px solid #fff;box-shadow:0 2px 9px #0006;transform:rotate(-45deg)}
</style></head><body><div id="map"></div><script>
var center=[120.9842,14.5995],is3D=false;
var map=new maplibregl.Map({container:'map',style:'https://api.maptiler.com/maps/streets-v4/style.json?key=${mapTilerKey}',center:center,zoom:13,pitch:0,attributionControl:false});
map.on('load',function(){
  var style=map.getStyle(),buildingSource=null,firstSymbolId;
  style.layers.forEach(function(layer){if(layer['source-layer']==='building'&&!buildingSource)buildingSource=layer.source;if(layer.type==='symbol'&&!firstSymbolId)firstSymbolId=layer.id});
  if(buildingSource){
    map.addLayer({id:'real-web-3d-buildings',source:buildingSource,'source-layer':'building',type:'fill-extrusion',minzoom:15,paint:{
      'fill-extrusion-color':['interpolate',['linear'],['get','render_height'],0,'#d7dbe3',200,'#526da8',400,'#9bb8ea'],
      'fill-extrusion-height':['interpolate',['linear'],['zoom'],15,0,16,['coalesce',['get','render_height'],12]],
      'fill-extrusion-base':['coalesce',['get','render_min_height'],0],'fill-extrusion-opacity':0.95
    }},firstSymbolId);
  }
});
function recenter(){map.easeTo({center:center,zoom:is3D?16:13,pitch:is3D?60:0,bearing:is3D?-17.6:0,duration:700})}
function toggle(){is3D=!is3D;map.easeTo({center:map.getCenter().toArray(),zoom:is3D?Math.max(map.getZoom(),15):map.getZoom(),pitch:is3D?60:0,bearing:is3D?-17.6:0,duration:700})}
window.addEventListener('message',function(e){if(e.data==='recenter')recenter();if(e.data==='toggle3d')toggle()});
</script></body></html>`;

let MapViewer:any;
if(Platform.OS==='web'){
	const { View } = require('react-native');
	MapViewer = function MapViewer(){
		return <View style={{width:'100%',height:'100%'}}><iframe id="mapFrame" srcDoc={mapHTML} style={{width:'100%',height:'100%',border:'none'}}/></View>;
	};
} else {
	const MapLibreGL = require('@maplibre/maplibre-react-native');
	MapViewer = function MapViewer({ is3D = false }: { is3D?: boolean }) {
		const mapRef = useRef<any>(null);
		const cameraRef = useRef<any>(null);
		const mapCenterRef = useRef<[number, number]>(MANILA_CENTER);
		const mapZoomRef = useRef(13);

		useEffect(() => {
			cameraRef.current?.easeTo({
				center: mapCenterRef.current,
				zoom: is3D ? Math.max(mapZoomRef.current, 13) : mapZoomRef.current,
				pitch: is3D ? 60 : 0,
				bearing: is3D ? -17.6 : 0,
				duration: 700,
			});
		}, [is3D]);

		const mapTilerStyle = JSON.stringify({
			version: 8,
			sources: {
				'base-map': {
					type: 'raster',
					tiles: [`https://api.maptiler.com/maps/streets-v4/256/{z}/{x}/{y}@2x.png?key=${mapTilerKey}`],
					tileSize: 512,
				},
			},
			layers: [{ id: 'base-map', type: 'raster', source: 'base-map' }],
		});
		const buildingTileJson = `https://api.maptiler.com/tiles/v3/tiles.json?key=${mapTilerKey}`;

		return (
			<MapLibreGL.Map
				ref={mapRef}
				style={{ flex: 1 }}
				mapStyle={mapTilerStyle}
				preferredFramesPerSecond={60}
				dragPan
				touchZoom
				touchRotate
				touchPitch
				onRegionDidChange={(event: any) => {
					const center = event.nativeEvent?.center;
					if (Array.isArray(center) && center.length === 2) {
						mapCenterRef.current = center as [number, number];
					}
					if (typeof event.nativeEvent?.zoom === 'number') {
						mapZoomRef.current = event.nativeEvent.zoom;
					}
				}}
			>
				<MapLibreGL.Camera
					ref={cameraRef}
					initialViewState={{ center: MANILA_CENTER, zoom: 13, pitch: 0, bearing: 0 }}
					maxBounds={MANILA_BOUNDS}
				/>
				<MapLibreGL.GeoJSONSource id="manila-evacuation-focus" data={MANILA_FOCUS_AREA}>
					<MapLibreGL.Layer
						id="manila-evacuation-focus-fill"
						type="fill"
						paint={{ 'fill-color': '#f4b942', 'fill-opacity': 0.08 }}
					/>
					<MapLibreGL.Layer
						id="manila-evacuation-focus-outline"
						type="line"
						paint={{ 'line-color': '#f4b942', 'line-width': 3, 'line-opacity': 0.9 }}
					/>
				</MapLibreGL.GeoJSONSource>
				{is3D && (
					<MapLibreGL.VectorSource
						id="maptiler-buildings"
						url={buildingTileJson}
						minzoom={13}
						maxzoom={15}
					>
						<MapLibreGL.Layer
							id="real-native-3d-buildings"
							type="fill-extrusion"
							source="maptiler-buildings"
							source-layer="building"
							minzoom={13}
							filter={['!=', ['get', 'hide_3d'], true]}
							paint={{
								'fill-extrusion-color': '#4f86b5',
								'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 12],
								'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
								'fill-extrusion-opacity': 0.7,
							}}
						/>
					</MapLibreGL.VectorSource>
				)}
			</MapLibreGL.Map>
		);
	};
}
export default MapViewer;
