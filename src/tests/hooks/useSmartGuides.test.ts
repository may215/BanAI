import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSmartGuides } from '../../hooks/useSmartGuides';
import type { CanvasElement } from '../../ElementsContext';

describe('useSmartGuides', () => {
  const canvasWidth = 595;
  const canvasHeight = 842;

  const elements: CanvasElement[] = [
    { id: '1', type: 'image', x: 100, y: 100, width: 200, height: 100, locked: false, visible: true, name: 'El 1' },
    { id: '2', type: 'text', x: 300, y: 200, width: 100, height: 50, locked: false, visible: true, name: 'El 2', text: 'Hi' },
  ];

  it('should snap to canvas center X', () => {
    const { result } = renderHook(() => useSmartGuides());
    // Element at x=270, y=400, width=50, height=50
    // center X = 295 → snap to canvas center (297.5), so x = 297.5 - 25 = 272.5
    // center Y = 425 → snap to canvas center (421), so y = 421 - 25 = 396
    const { x, y, guides } = result.current.computeGuides(
      'drag1', 270, 400, 50, 50, elements, canvasWidth, canvasHeight, 1
    );
    expect(x).toBeCloseTo(272.5, 1);
    expect(y).toBe(396);
    expect(guides.some(g => g.type === 'vertical' && g.position === canvasWidth / 2)).toBe(true);
    expect(guides.some(g => g.type === 'horizontal' && g.position === canvasHeight / 2)).toBe(true);
  });

  it('should snap to canvas center Y', () => {
    const { result } = renderHook(() => useSmartGuides());
    // Element at y=418, height=6 means center=421 → exactly at canvas center
    // First check: |newY - canvasCenter| = |418 - 421| = 3 < 5 → snap to 421
    const { guides } = result.current.computeGuides(
      'drag1', 100, 418, 200, 6, elements, canvasWidth, canvasHeight, 1
    );
    expect(guides.some(g => g.type === 'horizontal' && g.position === canvasHeight / 2)).toBe(true);
  });

  it('should snap to other element edges', () => {
    const { result } = renderHook(() => useSmartGuides());
    const { x, guides } = result.current.computeGuides(
      'drag1', 97, 400, 3, 50, elements, canvasWidth, canvasHeight, 1
    );
    expect(x).toBe(100); // snaped to element 1's left edge
    expect(guides.some(g => g.type === 'vertical' && g.position === 100)).toBe(true);
  });

  it('should not snap when far from snap point', () => {
    const { result } = renderHook(() => useSmartGuides());
    // Element at x=30, width=50: center=55, right=80 — all >5px from any snap point (0, 100, 200, 300, 400 etc.)
    // Element 1 left=100, so |80-100|=20 > 5. No snap.
    const { x, y, guides } = result.current.computeGuides(
      'drag1', 30, 30, 50, 50, elements, canvasWidth, canvasHeight, 1
    );
    expect(x).toBe(30);
    expect(y).toBe(30);
    expect(guides).toHaveLength(0);
  });

  it('should clear guides', () => {
    const { result } = renderHook(() => useSmartGuides());
    act(() => result.current.setGuides([{ type: 'vertical', position: 100 }]));
    expect(result.current.guides).toHaveLength(1);
    act(() => result.current.clearGuides());
    expect(result.current.guides).toHaveLength(0);
  });
});
