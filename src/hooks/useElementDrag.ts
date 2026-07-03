import React, { useState, useRef, useCallback } from 'react';
import type { CanvasElement } from '../ElementsContext';

interface DragState {
  id: string;
  startMouseX: number;
  startMouseY: number;
  startElX: number;
  startElY: number;
}

interface ResizeState {
  id: string;
  handle: string;
  startX: number;
  startY: number;
  elX: number;
  elY: number;
  elW: number;
  elH: number;
}

export function useElementDrag(
  elements: CanvasElement[],
  onUpdateElements: (cb: (prev: CanvasElement[]) => CanvasElement[]) => void,
  zoom: number,
) {
  const [dragging, setDragging] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const [resizing, setResizing] = useState<ResizeState | null>(null);

  const startDrag = useCallback((e: React.MouseEvent, id: string) => {
    const el = elements.find(el => el.id === id);
    if (!el) return;
    const state: DragState = {
      id,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startElX: el.x,
      startElY: el.y,
    };
    setDragging(state);
    dragRef.current = state;
  }, [elements]);

  const startResize = useCallback((e: React.MouseEvent, id: string, handle: string) => {
    const el = elements.find(el => el.id === id);
    if (!el) return;
    setResizing({
      id, handle,
      startX: e.clientX, startY: e.clientY,
      elX: el.x, elY: el.y, elW: el.width, elH: el.height,
    });
  }, [elements]);

  const updateDrag = useCallback((clientX: number, clientY: number, snapFn?: (x: number, y: number) => { x: number; y: number }) => {
    const d = dragRef.current;
    if (!d) return;
    const factor = zoom / 100;
    let newX = d.startElX + (clientX - d.startMouseX) / factor;
    let newY = d.startElY + (clientY - d.startMouseY) / factor;

    if (snapFn) {
      const snapped = snapFn(newX, newY);
      newX = snapped.x;
      newY = snapped.y;
    }

    onUpdateElements(prev => prev.map(item =>
      item.id === d.id ? { ...item, x: newX, y: newY } : item
    ));
  }, [zoom, onUpdateElements]);

  const updateResize = useCallback((clientX: number, clientY: number) => {
    setResizing(prev => {
      if (!prev) return prev;
      const factor = zoom / 100;
      const dx = (clientX - prev.startX) / factor;
      const dy = (clientY - prev.startY) / factor;

      let { elX, elY, elW, elH } = prev;
      switch (prev.handle) {
        case 'nw': elX = prev.elX + dx; elY = prev.elY + dy; elW = prev.elW - dx; elH = prev.elH - dy; break;
        case 'n': elY = prev.elY + dy; elH = prev.elH - dy; break;
        case 'ne': elY = prev.elY + dy; elW = prev.elW + dx; elH = prev.elH - dy; break;
        case 'e': elW = prev.elW + dx; break;
        case 'se': elW = prev.elW + dx; elH = prev.elH + dy; break;
        case 's': elH = prev.elH + dy; break;
        case 'sw': elX = prev.elX + dx; elW = prev.elW - dx; elH = prev.elH + dy; break;
        case 'w': elX = prev.elX + dx; elW = prev.elW - dx; break;
      }
      if (elW < 20) elW = 20;
      if (elH < 20) elH = 20;

      onUpdateElements(els => els.map(item =>
        item.id === prev.id ? { ...item, x: elX, y: elY, width: elW, height: elH } : item
      ));
      return prev;
    });
  }, [zoom, onUpdateElements]);

  const endInteraction = useCallback(() => {
    setDragging(null);
    dragRef.current = null;
    setResizing(null);
  }, []);

  return {
    draggingId: dragging?.id ?? null,
    resizing,
    startDrag,
    startResize,
    updateDrag,
    updateResize,
    endInteraction,
  };
}
