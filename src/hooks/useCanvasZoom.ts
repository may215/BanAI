import { useCallback } from 'react';

const MIN_ZOOM = 10;
const MAX_ZOOM = 300;
const ZOOM_STEP = 10;

export function useCanvasZoom(
  zoom: number,
  setZoom: (z: number) => void,
) {
  const zoomIn = useCallback(() => {
    setZoom(Math.min(MAX_ZOOM, zoom + ZOOM_STEP));
  }, [zoom, setZoom]);

  const zoomOut = useCallback(() => {
    setZoom(Math.max(MIN_ZOOM, zoom - ZOOM_STEP));
  }, [zoom, setZoom]);

  const zoomReset = useCallback(() => {
    setZoom(100);
  }, [setZoom]);

  const handleWheelZoom = useCallback((deltaY: number) => {
    const change = deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
    setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom + change)));
  }, [zoom, setZoom]);

  return { zoomIn, zoomOut, zoomReset, handleWheelZoom, MIN_ZOOM, MAX_ZOOM };
}
