"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";

const pinIcon = divIcon({
  className: "bsd-pin",
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  html: `<div style="width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-top:22px solid #EB1710;filter:drop-shadow(2px 2px 0 #031C3E)"></div>`,
});

function SyncView({
  center,
}: {
  center: [number, number];
}) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

function DragPin({
  position,
  onMove,
}: {
  position: [number, number];
  onMove: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onMove(e.latlng.lat, e.latlng.lng);
    },
  });
  return (
    <Marker
      position={position}
      icon={pinIcon}
      draggable
      eventHandlers={{
        dragend: (e) => {
          const p = e.target.getLatLng();
          onMove(p.lat, p.lng);
        },
      }}
    />
  );
}

type Props = {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
};

export function PinAjustable({ lat, lng, onChange }: Props) {
  const [pos, setPos] = useState<[number, number]>([lat, lng]);

  useEffect(() => {
    setPos([lat, lng]);
  }, [lat, lng]);

  function mover(dLat: number, dLng: number) {
    const nLat = pos[0] + dLat;
    const nLng = pos[1] + dLng;
    setPos([nLat, nLng]);
    onChange(nLat, nLng);
  }

  return (
    <div>
      <div className="h-56 overflow-hidden rounded-2xl border border-navy/10">
        <MapContainer
          center={pos}
          zoom={16}
          className="h-full w-full"
          zoomControl={false}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <SyncView center={pos} />
          <DragPin
            position={pos}
            onMove={(a, b) => {
              setPos([a, b]);
              onChange(a, b);
            }}
          />
        </MapContainer>
      </div>
      <p className="mt-2 text-sm text-navy/70">
        Arrastra el pin o usa los botones. También puedes tocar el mapa.
      </p>
      <div className="mt-2 grid grid-cols-3 gap-2" aria-label="Mover el pin">
        <span />
        <button
          type="button"
          className="min-h-11 rounded-full border border-navy/15 bg-blanco font-bold focus-visible:ring-4 focus-visible:ring-azul/40"
          aria-label="Mover pin hacia el norte"
          onClick={() => mover(0.00015, 0)}
        >
          ↑
        </button>
        <span />
        <button
          type="button"
          className="min-h-11 rounded-full border border-navy/15 bg-blanco font-bold focus-visible:ring-4 focus-visible:ring-azul/40"
          aria-label="Mover pin hacia el oeste"
          onClick={() => mover(0, -0.00015)}
        >
          ←
        </button>
        <button
          type="button"
          className="min-h-11 rounded-full border border-navy/15 bg-blanco font-bold focus-visible:ring-4 focus-visible:ring-azul/40"
          aria-label="Mover pin hacia el sur"
          onClick={() => mover(-0.00015, 0)}
        >
          ↓
        </button>
        <button
          type="button"
          className="min-h-11 rounded-full border border-navy/15 bg-blanco font-bold focus-visible:ring-4 focus-visible:ring-azul/40"
          aria-label="Mover pin hacia el este"
          onClick={() => mover(0, 0.00015)}
        >
          →
        </button>
      </div>
    </div>
  );
}
