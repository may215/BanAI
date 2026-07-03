import { useState, useRef, useCallback } from 'react';

interface PanState {
  x: number;
  y: number;
}

interface UseCanvasPanOptions {
  pan: PanState;
  setPan: (pan: PanState) => void;
}

export function useCanvasPan({ pan, setPan }: UseCanvasPanOptions) {
  const [isPanning, setIsPanning] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const startPanRef = useRef({ x: 0, y: 0 });

  const handlePanStart = useCallback((clientX: number, clientY: number) => {
    setIsPanning(true);
    startPanRef.current = { x: clientX - pan.x, y: clientY - pan.y };
  }, [pan.x, pan.y]);

  const handlePanMove = useCallback((clientX: number, clientY: number) => {
    setPan({
      x: clientX - startPanRef.current.x,
      y: clientY - startPanRef.current.y,
    });
  }, [setPan]);

  const handlePanEnd = useCallback(() => {
    setIsPanning(false);
  }, []);

  return {
    isPanning,
    isSpacePressed,
    setIsSpacePressed,
    handlePanStart,
    handlePanMove,
    handlePanEnd,
  };
}
