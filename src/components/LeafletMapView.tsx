import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { CategoryColors, Colors } from '../constants/theme';
import type { GeoPoint } from '../lib/gis';
import type { Restaurant } from '../types/database';

const RNWebView = WebView as unknown as React.ComponentType<any>;

export interface LeafletMapProps {
  center: GeoPoint;
  zoom?: number;
  userLocation?: GeoPoint | null;
  radiusKm?: number | null;
  restaurants?: Restaurant[];
  selectedRestaurantId?: string | null;
  clusterMode?: boolean;
  routeCoordinates?: [number, number][] | null;
  courierLocation?: GeoPoint | null;
  trackingRestaurant?: { name: string; latitude: number; longitude: number } | null;
  trackingDestination?: { label: string; latitude: number; longitude: number } | null;
  pickerMode?: boolean;
  interactive?: boolean;
  recenterTrigger?: number;
  onSelectRestaurant?: (restaurantId: string) => void;
  onPickCoordinate?: (point: GeoPoint) => void;
  style?: ViewStyle;
}

/**
 * Komponen Peta GIS OpenStreetMap + Leaflet berbasis WebView.
 * Berjalan mulus di Expo Go maupun Production APK Android tanpa API Key Google.
 * Mendukung: GPS marker, radius 1-5 km, 20 pin kategori, clustering, polyline OSRM,
 * live tracking kurir bergerak dinamis, dan mode coordinate picker untuk Admin.
 */
export function LeafletMapView({
  center,
  zoom = 15,
  userLocation,
  radiusKm,
  restaurants = [],
  selectedRestaurantId,
  clusterMode = false,
  routeCoordinates,
  courierLocation,
  trackingRestaurant,
  trackingDestination,
  pickerMode = false,
  interactive = true,
  recenterTrigger = 0,
  onSelectRestaurant,
  onPickCoordinate,
  style,
}: LeafletMapProps) {
  const webViewRef = useRef<any>(null);
  const readyRef = useRef(false);

  const initialHtml = useMemo(
    () => `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #map { width: 100%; height: 100%; background: #F4EFE6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .leaflet-tile-pane { filter: sepia(12%) saturate(92%) brightness(101%); }
    .leaflet-control-attribution { font-size: 9px !important; background: rgba(250,247,242,0.75) !important; color: #786960 !important; }
    .user-pulse {
      width: 18px; height: 18px; border-radius: 50%;
      background: #2E7D5B; border: 3px solid #FFFFFF;
      box-shadow: 0 0 0 8px rgba(46,125,91,0.22), 0 2px 6px rgba(61,37,30,0.25);
    }
    .resto-dot {
      width: 22px; height: 22px; border-radius: 50%;
      border: 2.5px solid #FFFFFF;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 3px 8px rgba(61,37,30,0.25);
    }
    .resto-dot-inner { width: 7px; height: 7px; border-radius: 50%; background: #FFFFFF; }
    .resto-selected-wrap { position: relative; display: flex; align-items: center; }
    .resto-pin {
      width: 34px; height: 34px; border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      background: #E86A24; border: 3px solid #FFFFFF;
      box-shadow: 0 4px 12px rgba(232,106,36,0.45);
      display: flex; align-items: center; justify-content: center;
    }
    .resto-pin-dot { width: 10px; height: 10px; border-radius: 50%; background: #FFFFFF; transform: rotate(45deg); }
    .pin-label {
      position: absolute; left: 40px; top: 2px;
      background: #3D251E; color: #FFFFFF;
      padding: 4px 9px; border-radius: 8px;
      font-size: 11px; font-weight: 700; white-space: nowrap;
      box-shadow: 0 4px 10px rgba(61,37,30,0.25);
    }
    .cluster-bubble {
      background: #E86A24; color: #FFFFFF;
      border: 3px solid #FFFFFF;
      border-radius: 50%; width: 38px; height: 38px;
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: 13px;
      box-shadow: 0 4px 12px rgba(61,37,30,0.28);
    }
    .courier-badge {
      width: 36px; height: 36px; border-radius: 50%;
      background: #3D251E; border: 3px solid #E86A24;
      color: #FFFFFF; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 0 0 7px rgba(232,106,36,0.22), 0 4px 12px rgba(61,37,30,0.35);
      font-size: 16px;
    }
    .track-pin {
      display: flex; align-items: center; gap: 6px;
    }
    .track-circle {
      width: 32px; height: 32px; border-radius: 50%;
      border: 2.5px solid #FFFFFF; display: flex; align-items: center; justify-content: center;
      color: #FFFFFF; font-size: 14px; font-weight: 700;
      box-shadow: 0 3px 10px rgba(61,37,30,0.28);
    }
    .track-tag {
      background: #FFFFFF; color: #3D251E; border: 1px solid #EAE0D5;
      padding: 3px 8px; border-radius: 6px; font-size: 10px; font-weight: 700;
      white-space: nowrap; box-shadow: 0 2px 6px rgba(61,37,30,0.12);
    }
    .picker-center {
      position: fixed; left: 50%; top: 50%; transform: translate(-50%, -100%);
      z-index: 999; pointer-events: none;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  ${
    pickerMode
      ? `<div class="picker-center">
          <div class="resto-pin"><div class="resto-pin-dot"></div></div>
        </div>`
      : ''
  }
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script src="https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js"></script>
  <script>
    const map = L.map('map', {
      zoomControl: false,
      dragging: ${interactive ? 'true' : 'false'},
      touchZoom: ${interactive ? 'true' : 'false'},
      scrollWheelZoom: ${interactive ? 'true' : 'false'},
      doubleClickZoom: ${interactive ? 'true' : 'false'}
    }).setView([${center.latitude}, ${center.longitude}], ${zoom});

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    let userMarker = null;
    let radiusCircle = null;
    let restaurantLayer = L.layerGroup().addTo(map);
    let routeCasing = null;
    let routeLine = null;
    let courierMarker = null;
    let trackRestoMarker = null;
    let trackDestMarker = null;

    const categoryColors = ${JSON.stringify(CategoryColors)};

    function postMsg(obj) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(obj));
      }
    }

    ${
      pickerMode
        ? `
    map.on('moveend', function() {
      const c = map.getCenter();
      postMsg({ type: 'pick', latitude: Number(c.lat.toFixed(6)), longitude: Number(c.lng.toFixed(6)) });
    });
    map.on('click', function(e) {
      map.panTo(e.latlng);
    });
    `
        : ''
    }

    window.updateMapState = function(payload) {
      // 1. User location + radius circle
      if (payload.userLocation) {
        const uLatLng = [payload.userLocation.latitude, payload.userLocation.longitude];
        if (!userMarker) {
          userMarker = L.marker(uLatLng, {
            icon: L.divIcon({ className: '', html: '<div class="user-pulse"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
            zIndexOffset: 500
          }).addTo(map);
        } else {
          userMarker.setLatLng(uLatLng);
        }

        if (payload.radiusKm) {
          const rMeters = payload.radiusKm * 1000;
          if (!radiusCircle) {
            radiusCircle = L.circle(uLatLng, {
              radius: rMeters,
              color: '#E86A24',
              weight: 1.6,
              dashArray: '6 5',
              fillColor: '#E86A24',
              fillOpacity: 0.06
            }).addTo(map);
          } else {
            radiusCircle.setLatLng(uLatLng);
            radiusCircle.setRadius(rMeters);
          }
        } else if (radiusCircle) {
          map.removeLayer(radiusCircle);
          radiusCircle = null;
        }
      }

      // 2. Restaurants (Normal pins or Cluster mode)
      if (restaurantLayer) {
        map.removeLayer(restaurantLayer);
      }

      if (payload.restaurants && payload.restaurants.length > 0) {
        if (payload.clusterMode && typeof L.markerClusterGroup === 'function') {
          restaurantLayer = L.markerClusterGroup({
            maxClusterRadius: 45,
            iconCreateFunction: function(cluster) {
              return L.divIcon({
                html: '<div class="cluster-bubble">' + cluster.getChildCount() + '</div>',
                className: '',
                iconSize: [38, 38]
              });
            }
          });
        } else {
          restaurantLayer = L.layerGroup();
        }

        payload.restaurants.forEach(function(r) {
          const isSelected = payload.selectedRestaurantId === r.restaurant_id;
          const color = categoryColors[r.kategori] || '#E86A24';
          const html = isSelected
            ? '<div class="resto-selected-wrap"><div class="resto-pin"><div class="resto-pin-dot"></div></div><div class="pin-label">' + r.nama + '</div></div>'
            : '<div class="resto-dot" style="background:' + color + '"><div class="resto-dot-inner"></div></div>';

          const marker = L.marker([r.latitude, r.longitude], {
            icon: L.divIcon({
              className: '',
              html: html,
              iconSize: isSelected ? [34, 34] : [22, 22],
              iconAnchor: isSelected ? [17, 34] : [11, 11]
            }),
            zIndexOffset: isSelected ? 900 : 100
          });

          marker.on('click', function() {
            postMsg({ type: 'selectRestaurant', restaurantId: r.restaurant_id });
          });

          restaurantLayer.addLayer(marker);
        });

        restaurantLayer.addTo(map);
      }

      // 3. OSRM Route Polyline
      if (routeCasing) { map.removeLayer(routeCasing); routeCasing = null; }
      if (routeLine) { map.removeLayer(routeLine); routeLine = null; }

      if (payload.routeCoordinates && payload.routeCoordinates.length > 1) {
        routeCasing = L.polyline(payload.routeCoordinates, {
          color: '#FFFFFF', weight: 7.5, opacity: 0.92, lineCap: 'round', lineJoin: 'round'
        }).addTo(map);
        routeLine = L.polyline(payload.routeCoordinates, {
          color: '#E86A24', weight: 4, opacity: 1, lineCap: 'round', lineJoin: 'round'
        }).addTo(map);

        if (payload.fitRoute) {
          map.fitBounds(routeLine.getBounds(), { padding: [46, 46] });
        }
      }

      // 4. Tracking Markers (Restaurant, Destination, Courier)
      if (payload.trackingRestaurant) {
        const tr = payload.trackingRestaurant;
        const html = '<div class="track-pin"><div class="track-circle" style="background:#E86A24">🍽</div><div class="track-tag">' + tr.name + '</div></div>';
        if (!trackRestoMarker) {
          trackRestoMarker = L.marker([tr.latitude, tr.longitude], {
            icon: L.divIcon({ className: '', html: html, iconSize: [32, 32], iconAnchor: [16, 16] }),
            zIndexOffset: 600
          }).addTo(map);
        } else {
          trackRestoMarker.setLatLng([tr.latitude, tr.longitude]);
        }
      }

      if (payload.trackingDestination) {
        const td = payload.trackingDestination;
        const html = '<div class="track-pin"><div class="track-circle" style="background:#2E7D5B">⌂</div><div class="track-tag" style="background:#2E7D5B;color:#fff;border-color:#2E7D5B">' + td.label + '</div></div>';
        if (!trackDestMarker) {
          trackDestMarker = L.marker([td.latitude, td.longitude], {
            icon: L.divIcon({ className: '', html: html, iconSize: [32, 32], iconAnchor: [16, 16] }),
            zIndexOffset: 600
          }).addTo(map);
        } else {
          trackDestMarker.setLatLng([td.latitude, td.longitude]);
        }
      }

      if (payload.courierLocation) {
        const cl = [payload.courierLocation.latitude, payload.courierLocation.longitude];
        if (!courierMarker) {
          courierMarker = L.marker(cl, {
            icon: L.divIcon({ className: '', html: '<div class="courier-badge">🛵</div>', iconSize: [36, 36], iconAnchor: [18, 18] }),
            zIndexOffset: 1000
          }).addTo(map);
        } else {
          courierMarker.setLatLng(cl);
        }
      } else if (courierMarker) {
        map.removeLayer(courierMarker);
        courierMarker = null;
      }
    };

    window.recenterMap = function(lat, lng, z) {
      map.setView([lat, lng], z || map.getZoom(), { animate: true });
    };

    postMsg({ type: 'ready' });
  </script>
</body>
</html>`,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pickerMode, interactive]
  );

  const pushState = (fitRoute = false) => {
    if (!readyRef.current || !webViewRef.current) return;
    const payload = {
      userLocation,
      radiusKm,
      restaurants: restaurants.map((r) => ({
        restaurant_id: r.restaurant_id,
        nama: r.nama,
        kategori: r.kategori,
        latitude: r.latitude,
        longitude: r.longitude,
      })),
      selectedRestaurantId,
      clusterMode,
      routeCoordinates,
      courierLocation,
      trackingRestaurant,
      trackingDestination,
      fitRoute,
    };
    const js = `window.updateMapState && window.updateMapState(${JSON.stringify(payload)}); true;`;
    webViewRef.current.injectJavaScript(js);
  };

  useEffect(() => {
    pushState(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    userLocation?.latitude,
    userLocation?.longitude,
    radiusKm,
    restaurants,
    selectedRestaurantId,
    clusterMode,
    courierLocation?.latitude,
    courierLocation?.longitude,
    trackingRestaurant?.latitude,
    trackingDestination?.latitude,
  ]);

  useEffect(() => {
    if (routeCoordinates && routeCoordinates.length > 1) {
      pushState(true);
    } else {
      pushState(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeCoordinates]);

  useEffect(() => {
    if (recenterTrigger > 0 && readyRef.current && webViewRef.current) {
      webViewRef.current.injectJavaScript(
        `window.recenterMap && window.recenterMap(${center.latitude}, ${center.longitude}, ${zoom}); true;`
      );
    }
  }, [recenterTrigger, center.latitude, center.longitude, zoom]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'ready') {
        readyRef.current = true;
        pushState(Boolean(routeCoordinates && routeCoordinates.length > 1));
      } else if (msg.type === 'selectRestaurant' && onSelectRestaurant) {
        onSelectRestaurant(msg.restaurantId);
      } else if (msg.type === 'pick' && onPickCoordinate) {
        onPickCoordinate({ latitude: msg.latitude, longitude: msg.longitude });
      }
    } catch {
      // ignore malformed messages
    }
  };

  return (
    <View style={[styles.container, style]}>
      <RNWebView
        ref={webViewRef}
        source={{ html: initialHtml }}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        originWhitelist={['*']}
        scrollEnabled={false}
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: Colors.warmAlabaster,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
