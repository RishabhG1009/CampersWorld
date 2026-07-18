"use client";

import { useEffect, useRef, useCallback } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

type Props = {
  campgrounds: any[];
  token: string;
  onBoundsChange?: (visibleIds: string[] | null) => void;
};

export default function ClusterMap({ campgrounds, token, onBoundsChange }: Props) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const initialBoundsSet = useRef(false);

  const getVisibleIds = useCallback(() => {
    const map = mapRef.current;
    if (!map || !onBoundsChange) return;

    const bounds = map.getBounds();
    if (!bounds) return;
    const zoom = map.getZoom();

    // At low zoom show everything
    if (zoom < 5) {
      onBoundsChange(null);
      return;
    }

    const visible = campgrounds
      .filter((c) => {
        if (!c.geometry?.coordinates) return false;
        const [lng, lat] = c.geometry.coordinates;
        return bounds.contains([lng, lat]);
      })
      .map((c) => c._id);

    onBoundsChange(visible);
  }, [campgrounds, onBoundsChange]);

  useEffect(() => {
    if (!mapContainer.current || !token) return;

    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/outdoors-v12",
      center: [77.1025, 28.7041],
      zoom: 4,
    });
    mapRef.current = map;

    map.addControl(new mapboxgl.NavigationControl());

    const geojson = {
      type: "FeatureCollection" as const,
      features: campgrounds.map((c) => ({
        type: "Feature" as const,
        geometry: c.geometry,
        properties: {
          id: c._id,
          popUpMarkup: `<strong><a href='/campgrounds/${c._id}'>${c.title}</a></strong><p>${c.location}</p>`,
        },
      })),
    };

    map.on("load", () => {
      map.addSource("campgrounds", {
        type: "geojson",
        data: geojson,
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50,
      });

      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "campgrounds",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": [
            "step",
            ["get", "point_count"],
            "#51bbd6",
            10,
            "#f1f075",
            30,
            "#f28cb1",
          ],
          "circle-radius": [
            "step",
            ["get", "point_count"],
            18,
            10,
            24,
            30,
            30,
          ],
        },
      });

      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "campgrounds",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Bold"],
          "text-size": 12,
        },
      });

      map.addLayer({
        id: "unclustered-point",
        type: "circle",
        source: "campgrounds",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": "#11b4da",
          "circle-radius": 5,
          "circle-stroke-width": 1,
          "circle-stroke-color": "#fff",
        },
      });

      map.on("click", "clusters", (e) => {
        const features = map.queryRenderedFeatures(e.point, {
          layers: ["clusters"],
        });
        const clusterId = features[0].properties!.cluster_id;
        (map.getSource("campgrounds") as mapboxgl.GeoJSONSource).getClusterExpansionZoom(
          clusterId,
          (err, zoom) => {
            if (err) return;
            map.easeTo({
              center: (features[0].geometry as any).coordinates,
              zoom: zoom!,
            });
          }
        );
      });

      map.on("click", "unclustered-point", (e) => {
        const coords = (e.features![0].geometry as any).coordinates.slice();
        const markup = e.features![0].properties!.popUpMarkup;
        new mapboxgl.Popup().setLngLat(coords).setHTML(markup).addTo(map);
      });

      map.on("mouseenter", "clusters", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "clusters", () => {
        map.getCanvas().style.cursor = "";
      });

      initialBoundsSet.current = true;
    });

    map.on("moveend", getVisibleIds);
    map.on("zoomend", getVisibleIds);

    return () => map.remove();
  }, [campgrounds, token, getVisibleIds]);

  return (
    <div
      ref={mapContainer}
      className="w-full h-[400px] rounded-xl shadow-lg mb-8"
    />
  );
}
