"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

type Props = {
  coordinates: [number, number];
  title: string;
  location: string;
  token: string;
};

export default function ShowMap({ coordinates, title, location, token }: Props) {
  const mapContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapContainer.current || !token) return;

    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/outdoors-v12",
      center: coordinates,
      zoom: 11,
    });

    map.addControl(new mapboxgl.NavigationControl());

    new mapboxgl.Marker()
      .setLngLat(coordinates)
      .setPopup(
        new mapboxgl.Popup({ offset: 25 }).setHTML(
          `<h4 class="font-bold">${title}</h4><p>${location}</p>`
        )
      )
      .addTo(map);

    return () => map.remove();
  }, [coordinates, title, location, token]);

  return (
    <div
      ref={mapContainer}
      className="w-full h-[300px] rounded-xl shadow-lg"
    />
  );
}
