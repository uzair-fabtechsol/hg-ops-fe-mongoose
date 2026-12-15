// IMPORTS
import { useCallback, useEffect, useId, useRef, useState } from "react";
import * as L from "leaflet";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import { Layers } from "lucide-react";
import { setWorkerUrl } from "maplibre-gl";
import type { Map as MapLibreMap } from "maplibre-gl";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

import AppAlert from "@/components/common/AppAlert";
import AppIcon from "@/components/common/AppIcon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useMapStylePreference } from "@/hooks/useMapStylePreference";
import {
  JOB_LOCATION_MAP_BOUNDS,
  JOB_LOCATION_MAP_DEFAULT_CENTER,
  JOB_LOCATION_MAP_DEFAULT_ZOOM,
  JOB_LOCATION_MAP_STYLES,
  JOB_LOCATION_MAP_STYLE_ATTRIBUTIONS,
  JOB_LOCATION_MAP_STYLE_OPTIONS,
} from "@/constants/job";
import type { JobLocation } from "@/response-types/jobResponseType";
import type { LocationMapCanvasProps } from "@/types/ui";

import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";

setWorkerUrl(maplibreWorkerUrl);

// HELPER FUNCTIONS
const formatLocation = ({ lat, lng }: JobLocation) =>
  `${lat.toFixed(5)}, ${lng.toFixed(5)}`;

// Map canvas with selectable job locations and changeable basemap styles
// CMP
const LocationMapCanvas = ({
  location,
  onLocationSelect,
  markers,
  selectedMarkerId,
  onMarkerSelect,
  fitMarkers = false,
  mapHeightClassName = "h-140",
  showCoordinates = true,
  containerRef,
}: LocationMapCanvasProps) => {
  // VARS
  const mapId = useId();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const mapLibreMapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const markerRefs = useRef(new Map<string, L.CircleMarker>());
  const locationRef = useRef(location);
  const onLocationSelectRef = useRef(onLocationSelect);
  const onMarkerSelectRef = useRef(onMarkerSelect);
  const [mapStyle, setMapStyle] = useMapStylePreference();
  const mapStyleRef = useRef(mapStyle);
  const [hasMapError, setHasMapError] = useState(false);
  const [hasOutOfBoundsClick, setHasOutOfBoundsClick] = useState(false);

  // FUNCTIONS
  const handleContainerRef = useCallback(
    (element: HTMLDivElement | null) => {
      mapContainerRef.current = element;
      containerRef?.(element);
    },
    [containerRef],
  );

  const handleMapStyleChange = (nextStyle: string | null) => {
    const matchingStyle = JOB_LOCATION_MAP_STYLE_OPTIONS.find(
      ({ value }) => value === nextStyle,
    );
    if (matchingStyle) setMapStyle(matchingStyle.value);
  };

  useEffect(() => {
    locationRef.current = location;
    onLocationSelectRef.current = onLocationSelect;
    onMarkerSelectRef.current = onMarkerSelect;
  }, [location, onLocationSelect, onMarkerSelect]);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const markerCollection = markerRefs.current;
    const initialLocation =
      locationRef.current ?? JOB_LOCATION_MAP_DEFAULT_CENTER;
    const locationBounds = L.latLngBounds(JOB_LOCATION_MAP_BOUNDS);
    const map = L.map(container, {
      scrollWheelZoom: false,
      touchZoom: false,
      minZoom: JOB_LOCATION_MAP_DEFAULT_ZOOM,
      maxZoom: 19,
      maxBounds: locationBounds,
      maxBoundsViscosity: 1,
    }).setView(
      [initialLocation.lat, initialLocation.lng],
      locationRef.current ? 15 : JOB_LOCATION_MAP_DEFAULT_ZOOM,
    );
    const openFreeMapLayer = maplibreGL({
      style: JOB_LOCATION_MAP_STYLES[mapStyleRef.current],
    }).addTo(map);
    const maplibreMap = openFreeMapLayer.getMaplibreMap();
    const handleMapLoad = () => setHasMapError(false);
    const handleMapError = () => setHasMapError(true);
    const handleMapClick = (event: L.LeafletMouseEvent) => {
      const selectLocation = onLocationSelectRef.current;
      if (!selectLocation) return;

      if (!locationBounds.contains(event.latlng)) {
        setHasOutOfBoundsClick(true);
        return;
      }

      setHasOutOfBoundsClick(false);
      selectLocation({
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      });
    };

    maplibreMap.on("load", handleMapLoad);
    maplibreMap.on("style.load", handleMapLoad);
    maplibreMap.on("error", handleMapError);
    map.on("click", handleMapClick);
    mapRef.current = map;
    mapLibreMapRef.current = maplibreMap;

    return () => {
      map.off("click", handleMapClick);
      maplibreMap.off("load", handleMapLoad);
      maplibreMap.off("style.load", handleMapLoad);
      maplibreMap.off("error", handleMapError);
      map.remove();
      mapRef.current = null;
      mapLibreMapRef.current = null;
      markerRef.current = null;
      markerCollection.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const maplibreMap = mapLibreMapRef.current;
    if (!map || !maplibreMap) return;

    if (mapStyleRef.current !== mapStyle) {
      mapStyleRef.current = mapStyle;
      maplibreMap.setStyle(JOB_LOCATION_MAP_STYLES[mapStyle]);
    }

    Object.values(JOB_LOCATION_MAP_STYLE_ATTRIBUTIONS).forEach((attribution) =>
      map.attributionControl.removeAttribution(attribution),
    );
    map.attributionControl.addAttribution(
      JOB_LOCATION_MAP_STYLE_ATTRIBUTIONS[mapStyle],
    );
  }, [mapStyle]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!location) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    if (!markerRef.current) {
      markerRef.current = L.circleMarker([location.lat, location.lng], {
        radius: 8,
        color: "#ffffff",
        weight: 2,
        fillColor: "#dc2626",
        fillOpacity: 1,
      }).addTo(map);
      return;
    }

    markerRef.current.setLatLng([location.lat, location.lng]);
  }, [location]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const visibleMarkers = markers ?? [];
    const visibleMarkerIds = new Set(visibleMarkers.map(({ id }) => id));

    for (const [markerId, marker] of markerRefs.current) {
      if (!visibleMarkerIds.has(markerId)) {
        marker.remove();
        markerRefs.current.delete(markerId);
      }
    }

    visibleMarkers.forEach(({ id, location: markerLocation, color }) => {
      const markerOptions: L.CircleMarkerOptions = {
        radius: 8,
        color: "#ffffff",
        weight: id === selectedMarkerId ? 4 : 2,
        fillColor: color,
        fillOpacity: 1,
      };
      const marker = markerRefs.current.get(id);

      if (marker) {
        marker.setLatLng([markerLocation.lat, markerLocation.lng]);
        marker.setStyle(markerOptions);
        return;
      }

      const newMarker = L.circleMarker(
        [markerLocation.lat, markerLocation.lng],
        markerOptions,
      ).addTo(map);
      newMarker.on("click", () => onMarkerSelectRef.current?.(id));
      markerRefs.current.set(id, newMarker);
    });
  }, [markers, selectedMarkerId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fitMarkers || !markers?.length) return;

    const markerBounds = L.latLngBounds(
      markers.map(({ location: markerLocation }) =>
        L.latLng(markerLocation.lat, markerLocation.lng),
      ),
    );
    map.fitBounds(markerBounds, { padding: [32, 32], maxZoom: 13 });
  }, [fitMarkers, markers]);

  // JSX
  return (
    <div className="space-y-2">
      <div className="relative">
        <div
          ref={handleContainerRef}
          id={mapId}
          tabIndex={0}
          role="application"
          aria-label={
            onLocationSelect
              ? "Zoom and pan the map, then click to select a job location"
              : "Map of job locations. Select a marker to see job details."
          }
          className={cn(
            "relative isolate z-0 w-full overflow-hidden rounded-sm border",
            mapHeightClassName,
          )}
        />
        <div className="absolute top-3 right-3 z-10">
          <Select value={mapStyle} onValueChange={handleMapStyleChange}>
            <SelectTrigger
              aria-label="Map style"
              className="w-36 bg-background/95 shadow-md backdrop-blur"
            >
              <AppIcon icon={Layers} className="size-4" inheritColor />
              <SelectValue placeholder="Map style" />
            </SelectTrigger>
            <SelectContent align="end">
              {JOB_LOCATION_MAP_STYLE_OPTIONS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasMapError && (
        <AppAlert
          variant="warning"
          title="Map tiles could not be loaded"
          description="Check your internet connection and try again."
        />
      )}

      {hasOutOfBoundsClick && (
        <AppAlert
          variant="warning"
          title="Choose a point within the UK map bounds"
          description="The selected point is outside the allowed map area."
        />
      )}

      {showCoordinates && (
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {location
            ? `Selected coordinates: ${formatLocation(location)}`
            : "Pan and zoom to the site, then click the map to place the job pin."}
        </p>
      )}
    </div>
  );
};

export default LocationMapCanvas;
