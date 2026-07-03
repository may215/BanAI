import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useElementDrag } from '../../hooks/useElementDrag';
import type { CanvasElement } from '../../ElementsContext';

describe('useElementDrag', () => {
  const elements: CanvasElement[] = [
    { id: 'el1', type: 'image', x: 100, y: 100, width: 200, height: 200, locked: false, visible: true, name: 'Test' },
  ];

  let currentElements = [...elements];
  const onUpdate = vi.fn((cb: (prev: CanvasElement[]) => CanvasElement[]) => {
    currentElements = cb(currentElements);
  });

  it('should start drag with correct state', () => {
    const { result } = renderHook(() => useElementDrag(currentElements, onUpdate, 100));
    const mouseEvent = { clientX: 150, clientY: 150, stopPropagation: vi.fn() } as any;
    act(() => result.current.startDrag(mouseEvent, 'el1'));
    expect(result.current.draggingId).toBe('el1');
  });

  it('should update position on drag', () => {
    const { result } = renderHook(() => useElementDrag(currentElements, onUpdate, 100));
    const mouseEvent = { clientX: 150, clientY: 150, stopPropagation: vi.fn() } as any;
    act(() => result.current.startDrag(mouseEvent, 'el1'));
    act(() => result.current.updateDrag(200, 200));
    expect(currentElements[0].x).toBe(150);
    expect(currentElements[0].y).toBe(150);
  });

  it('should start resize', () => {
    const { result } = renderHook(() => useElementDrag(currentElements, onUpdate, 100));
    const mouseEvent = { clientX: 300, clientY: 300, stopPropagation: vi.fn() } as any;
    act(() => result.current.startResize(mouseEvent, 'el1', 'se'));
    expect(result.current.resizing).toBeTruthy();
    expect(result.current.resizing?.handle).toBe('se');
  });

  it('should update resize from SE handle', () => {
    const { result } = renderHook(() => useElementDrag(currentElements, onUpdate, 100));
    const mouseEvent = { clientX: 300, clientY: 300, stopPropagation: vi.fn() } as any;
    act(() => result.current.startResize(mouseEvent, 'el1', 'se'));
    act(() => result.current.updateResize(400, 400));
    expect(currentElements[0].width).toBe(300);
    expect(currentElements[0].height).toBe(300);
  });

  it('should update resize from NW handle', () => {
    currentElements = [{ ...elements[0], x: 200, y: 200, width: 200, height: 200 }];
    const { result } = renderHook(() => useElementDrag(currentElements, onUpdate, 100));
    const mouseEvent = { clientX: 200, clientY: 200, stopPropagation: vi.fn() } as any;
    act(() => result.current.startResize(mouseEvent, 'el1', 'nw'));
    act(() => result.current.updateResize(210, 210));
    expect(currentElements[0].x).toBe(210);
    expect(currentElements[0].y).toBe(210);
    expect(currentElements[0].width).toBe(190);
    expect(currentElements[0].height).toBe(190);
  });

  it('should enforce minimum size of 20px', () => {
    currentElements = [{ ...elements[0] }];
    const { result } = renderHook(() => useElementDrag(currentElements, onUpdate, 100));
    const mouseEvent = { clientX: 100, clientY: 100, stopPropagation: vi.fn() as any };
    act(() => result.current.startResize(mouseEvent, 'el1', 'nw'));
    act(() => result.current.updateResize(300, 300));
    expect(currentElements[0].width).toBeGreaterThanOrEqual(20);
    expect(currentElements[0].height).toBeGreaterThanOrEqual(20);
  });

  it('should end interaction', () => {
    const { result } = renderHook(() => useElementDrag(currentElements, onUpdate, 100));
    expect(result.current.draggingId).toBe(null);
    expect(result.current.resizing).toBe(null);
  });
});
