"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import { divIcon } from "leaflet";
import type { SemaforoNivel } from "@/lib/tipos";
import "leaflet/dist/leaflet.css";

export type FocoAutoridadMapa = {
  id: string;
  lat: number;
  lng: number;
  semaforo: SemaforoNivel;
  estado: string;
  es_vivienda?: boolean;
};

const COLORES: Record<SemaforoNivel, string> = {
  alta: "#EB1710",
  media: "#F6CB2F",
  baja: "#56A303",
};

function icono(f: FocoAutoridadMapa, seleccionado: boolean) {
  const color = f.estado === "resuelto" ? "#56A303" : COLORES[f.semaforo];
  const forma = f.es_vivienda ? "8px" : "12px";
  const borde = seleccionado ? "3px solid #024D89" : "3px solid #fff";
  return divIcon({
    className: "bsd-aut-marcador",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    html: `<div style="width:32px;height:32px;border-radius:${forma};background:${color};border:${borde};outline:2px solid #031C3E;box-shadow:2px 3px 0 #031C3E" title="${f.es_vivienda ? "Vivienda, con consentimiento" : "Espacio público"}"></div>`,
  });
}

function Fit({ focos }: { focos: FocoAutoridadMapa[] }) {
  const map = useMap();
  useEffect(() => {
    if (focos.length === 0) return;
    const lats = focos.map((f) => f.lat);
    const lngs = focos.map((f) => f.lng);
    map.fitBounds(
      [
        [Math.min(...lats) - 0.005, Math.min(...lngs) - 0.005],
        [Math.max(...lats) + 0.005, Math.max(...lngs) + 0.005],
      ],
      { padding: [24, 24] },
    );
  }, [focos, map]);
  return null;
}

type Props = {
  focos: FocoAutoridadMapa[];
  seleccionadoId?: string | null;
  onSelect?: (id: string) => void;
};

export function MapaAutoridad({ focos, seleccionadoId, onSelect }: Props) {
  const center: [number, number] =
    focos.length > 0 ? [focos[0].lat, focos[0].lng] : [-12.0464, -77.0428];

  return (
    <MapContainer
      center={center}
      zoom={13}
      className="h-full min-h-[320px] w-full rounded-2xl"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Fit focos={focos} />
      {focos.map((f) => (
        <Marker
          key={f.id}
          position={[f.lat, f.lng]}
          icon={icono(f, f.id === seleccionadoId)}
          eventHandlers={{
            click: () => onSelect?.(f.id),
          }}
        />
      ))}
    </MapContainer>
  );
}
