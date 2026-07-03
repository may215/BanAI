import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCanvasPan } from '../../hooks/useCanvasPan';

describe('useCanvasPan', () => {
  const defaultPan = { x: 0, y: 0 };
  const setPan = vi.fn();

  it('should start with panning false', () => {
    const { result } = renderHook(() => useCanvasPan({ pan: defaultPan, setPan }));
    expect(result.current.isPanning).toBe(false);
    expect(result.current.isSpacePressed).toBe(false);
  });

  it('should start panning on handlePanStart', () => {
    const { result } = renderHook(() => useCanvasPan({ pan: defaultPan, setPan }));
    act(() => result.current.handlePanStart(100, 200));
    expect(result.current.isPanning).toBe(true);
  });

  it('should update pan on move', () => {
    const { result } = renderHook(() => useCanvasPan({ pan: defaultPan, setPan }));
    act(() => result.current.handlePanStart(100, 200));
    act(() => result.current.handlePanMove(150, 250));
    expect(setPan).toHaveBeenCalledWith({ x: 50, y: 50 });
  });

  it('should stop panning on end', () => {
    const { result } = renderHook(() => useCanvasPan({ pan: defaultPan, setPan }));
    act(() => result.current.handlePanStart(100, 200));
    act(() => result.current.handlePanEnd());
    expect(result.current.isPanning).toBe(false);
  });

  it('should toggle space pressed', () => {
    const { result } = renderHook(() => useCanvasPan({ pan: defaultPan, setPan }));
    act(() => result.current.setIsSpacePressed(true));
    expect(result.current.isSpacePressed).toBe(true);
  });
});
