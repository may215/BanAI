import React, { useState, useCallback } from 'react';
import type { CanvasElement } from '../ElementsContext';

export interface Guide {
  type: 'vertical' | 'horizontal';
  position: number;
}

const SNAP_THRESHOLD_PX = 5;

export function useSmartGuides() {
  const [guides, setGuides] = useState<Guide[]>([]);

  const computeGuides = useCallback((
    draggingId: string,
    newX: number,
    newY: number,
    elWidth: number,
    elHeight: number,
    elements: CanvasElement[],
    canvasWidth: number,
    canvasHeight: number,
    zoomFactor: number,
  ): { x: number; y: number; guides: Guide[] } => {
    const threshold = SNAP_THRESHOLD_PX / zoomFactor;
    const newGuides: Guide[] = [];

    // Collect snap points
    const vPoints = [0, canvasWidth / 2, canvasWidth];
    const hPoints = [0, canvasHeight / 2, canvasHeight];

    elements.forEach(other => {
      if (other.id !== draggingId && other.visible) {
        vPoints.push(other.x, other.x + other.width / 2, other.x + other.width);
        hPoints.push(other.y, other.y + other.height / 2, other.y + other.height);
      }
    });

    let snapX = newX;
    let snapY = newY;
    const cx = newX + elWidth / 2;
    const rx = newX + elWidth;

    for (const p of vPoints) {
      if (Math.abs(snapX - p) < threshold) { snapX = p; newGuides.push({ type: 'vertical', position: p }); break; }
      if (Math.abs(cx - p) < threshold) { snapX = p - elWidth / 2; newGuides.push({ type: 'vertical', position: p }); break; }
      if (Math.abs(rx - p) < threshold) { snapX = p - elWidth; newGuides.push({ type: 'vertical', position: p }); break; }
    }

    const cy = newY + elHeight / 2;
    const by = newY + elHeight;

    for (const p of hPoints) {
      if (Math.abs(snapY - p) < threshold) { snapY = p; newGuides.push({ type: 'horizontal', position: p }); break; }
      if (Math.abs(cy - p) < threshold) { snapY = p - elHeight / 2; newGuides.push({ type: 'horizontal', position: p }); break; }
      if (Math.abs(by - p) < threshold) { snapY = p - elHeight; newGuides.push({ type: 'horizontal', position: p }); break; }
    }

    return { x: snapX, y: snapY, guides: newGuides };
  }, []);

  const clearGuides = useCallback(() => setGuides([]), []);

  return { guides, setGuides: setGuides as React.Dispatch<React.SetStateAction<Guide[]>>, computeGuides, clearGuides };
}
