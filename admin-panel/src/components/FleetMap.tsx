import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Geofence, Vehicle } from '../types';

interface FleetMapProps {
  vehicles: Vehicle[];
  geofences: Geofence[];
  selectedVehicleId: string | null;
  onSelectVehicle: (id: string) => void;
  showRoutes: boolean;
}

export const FleetMap: React.FC<FleetMapProps> = ({
  vehicles,
  geofences,
  selectedVehicleId,
  onSelectVehicle,
  showRoutes,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const first = vehicles[0];
    const center: [number, number] = first
      ? [first.latitude, first.longitude]
      : [30.1636, 73.5685];

    const map = L.map(containerRef.current, {
      center,
      zoom: 14,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    geofences
      .filter((g) => g.active)
      .forEach((geo) => {
        L.circle([geo.latitude, geo.longitude], {
          radius: geo.radius_meters,
          color: '#D92B3A',
          fillColor: '#D92B3A',
          fillOpacity: 0.1,
          weight: 1.5,
        })
          .bindTooltip(geo.name)
          .addTo(group);
      });

    vehicles.forEach((veh) => {
      if (showRoutes && Array.isArray(veh.route_history) && veh.route_history.length > 1) {
        const coords = veh.route_history.map(
          (p) => [p.latitude, p.longitude] as [number, number],
        );
        L.polyline(coords, { color: '#D92B3A', weight: 4, opacity: 0.85 }).addTo(group);
      }

      const icon = L.divIcon({
        className: 'custom-car-marker',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        html: `
          <div style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;transform:rotate(${veh.heading}deg);">
            <div style="width:16px;height:30px;border-radius:5px;background:#D92B3A;border:2px solid #7F1D1D;box-shadow:0 2px 6px rgba(0,0,0,0.4);position:relative;">
              <div style="width:10px;height:5px;background:#1E293B;margin:3px auto 0;border-radius:2px;"></div>
              <div style="width:10px;height:4px;background:#1E293B;margin:8px auto 0;border-radius:1px;"></div>
            </div>
          </div>
        `,
      });

      const marker = L.marker([veh.latitude, veh.longitude], { icon });
      marker.bindPopup(
        `<strong>${veh.plate}</strong> (${veh.driver_name})<br/>Status: ${veh.status.toUpperCase()}<br/>Speed: ${veh.speed_kmh} km/h<br/>${veh.address}`,
      );
      marker.on('click', () => onSelectVehicle(veh.id));
      marker.addTo(group);
    });

    const focused = vehicles.find((v) => v.id === selectedVehicleId);
    if (focused) {
      map.panTo([focused.latitude, focused.longitude], { animate: true });
    }
  }, [vehicles, geofences, selectedVehicleId, showRoutes, onSelectVehicle]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 460,
        borderRadius: 14,
        overflow: 'hidden',
      }}
    />
  );
};
