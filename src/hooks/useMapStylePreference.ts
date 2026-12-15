// IMPORTS
import { useCallback, useSyncExternalStore } from "react";

import { JOB_LOCATION_MAP_STYLE_OPTIONS } from "@/constants/job";
import type { LocationMapStyle } from "@/types/ui";

// CONSTANTS
const MAP_STYLE_STORAGE_KEY = "job-map-style";
const DEFAULT_MAP_STYLE: LocationMapStyle = "liberty";
const listeners = new Set<() => void>();

// HELPER FUNCTIONS
const isLocationMapStyle = (value: string | null): value is LocationMapStyle =>
  JOB_LOCATION_MAP_STYLE_OPTIONS.some((option) => option.value === value);

const readStoredMapStyle = (): LocationMapStyle => {
  try {
    const storedStyle = localStorage.getItem(MAP_STYLE_STORAGE_KEY);
    return isLocationMapStyle(storedStyle) ? storedStyle : DEFAULT_MAP_STYLE;
  } catch {
    return DEFAULT_MAP_STYLE;
  }
};

let currentMapStyle = readStoredMapStyle();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  const handleStorageChange = (event: StorageEvent) => {
    if (event.key !== MAP_STYLE_STORAGE_KEY && event.key !== null) return;

    const nextStyle = readStoredMapStyle();
    if (nextStyle === currentMapStyle) return;

    currentMapStyle = nextStyle;
    listeners.forEach((notify) => notify());
  };
  window.addEventListener("storage", handleStorageChange);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorageChange);
  };
};

const getSnapshot = () => currentMapStyle;
const getServerSnapshot = () => DEFAULT_MAP_STYLE;

// Basemap choice shared by every map and persisted for the next visit
// FUNCTION
const useMapStylePreference = () => {
  // VARS
  const mapStyle = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  // FUNCTIONS
  const setMapStyle = useCallback((nextStyle: LocationMapStyle) => {
    currentMapStyle = nextStyle;

    try {
      localStorage.setItem(MAP_STYLE_STORAGE_KEY, nextStyle);
    } catch {
      // The selected style still applies to every map in this session.
    }

    listeners.forEach((notify) => notify());
  }, []);

  return [mapStyle, setMapStyle] as const;
};

export { useMapStylePreference };
