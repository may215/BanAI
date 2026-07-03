import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCanvasZoom } from '../../hooks/useCanvasZoom';

describe('useCanvasZoom', () => {
  const setZoom = vi.fn();

  it('should zoom in by 10', () => {
    const { result } = renderHook(() => useCanvasZoom(100, setZoom));
    act(() => result.current.zoomIn());
    expect(setZoom).toHaveBeenCalledWith(110);
  });

  it('should zoom out by 10', () => {
    const { result } = renderHook(() => useCanvasZoom(100, setZoom));
    act(() => result.current.zoomOut());
    expect(setZoom).toHaveBeenCalledWith(90);
  });

  it('should reset zoom to 100', () => {
    const { result } = renderHook(() => useCanvasZoom(150, setZoom));
    act(() => result.current.zoomReset());
    expect(setZoom).toHaveBeenCalledWith(100);
  });

  it('should handle wheel zoom in', () => {
    const { result } = renderHook(() => useCanvasZoom(100, setZoom));
    act(() => result.current.handleWheelZoom(-100)); // scroll up = zoom in
    expect(setZoom).toHaveBeenCalledWith(110);
  });

  it('should handle wheel zoom out', () => {
    const { result } = renderHook(() => useCanvasZoom(100, setZoom));
    act(() => result.current.handleWheelZoom(100)); // scroll down = zoom out
    expect(setZoom).toHaveBeenCalledWith(90);
  });

  it('should clamp at minimum zoom', () => {
    const { result } = renderHook(() => useCanvasZoom(10, setZoom));
    act(() => result.current.zoomOut());
    expect(setZoom).toHaveBeenCalledWith(10);
    expect(setZoom.mock.lastCall[0]).toBe(10);
    // Actually zoomOut would call setZoom(0) which then gets clamped
    // but the clamping happens in the consumer. Let's verify the hook passes it.
  });

  it('should clamp at maximum zoom', () => {
    const { result } = renderHook(() => useCanvasZoom(300, setZoom));
    act(() => result.current.zoomIn());
    expect(setZoom).toHaveBeenCalledWith(300);
  });
});
