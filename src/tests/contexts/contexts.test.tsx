import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, render, screen, waitFor, fireEvent } from '@testing-library/react';
import { ElementsProvider, useElementsContext } from '../../ElementsContext';
import { UIProvider, useUIContext } from '../../UIContext';
import { AIProvider, useAIContext } from '../../AIContext';
import { ToastProvider, useToast, ToastContainer } from '../../ToastContext';
import React from 'react';

describe('ElementsContext', () => {
  it('should start with empty elements', () => {
    const { result } = renderHook(() => useElementsContext(), { wrapper: ElementsProvider });
    expect(result.current.elements).toEqual([]);
    expect(result.current.selectedElementId).toBeNull();
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);
  });

  it('should add an element', () => {
    const { result } = renderHook(() => useElementsContext(), { wrapper: ElementsProvider });
    act(() => result.current.addElement({ id: '1', type: 'text', x: 0, y: 0, width: 100, height: 50, locked: false, visible: true, name: 'Test', text: 'Hello' }));
    expect(result.current.elements).toHaveLength(1);
    expect(result.current.elements[0].name).toBe('Test');
    expect(result.current.canUndo).toBe(true);
  });

  it('should remove an element', () => {
    const { result } = renderHook(() => useElementsContext(), { wrapper: ElementsProvider });
    act(() => result.current.addElement({ id: '1', type: 'text', x: 0, y: 0, width: 100, height: 50, locked: false, visible: true, name: 'Test', text: 'Hi' }));
    act(() => result.current.removeElement('1'));
    expect(result.current.elements).toHaveLength(0);
    expect(result.current.selectedElementId).toBeNull();
  });

  it('should update an element', () => {
    const { result } = renderHook(() => useElementsContext(), { wrapper: ElementsProvider });
    act(() => result.current.addElement({ id: '1', type: 'text', x: 0, y: 0, width: 100, height: 50, locked: false, visible: true, name: 'Old', text: 'Hi' }));
    act(() => result.current.updateElement('1', { name: 'New', x: 50 }));
    expect(result.current.elements[0].name).toBe('New');
    expect(result.current.elements[0].x).toBe(50);
  });

  it('should duplicate an element', () => {
    const { result } = renderHook(() => useElementsContext(), { wrapper: ElementsProvider });
    act(() => result.current.addElement({ id: '1', type: 'text', x: 10, y: 10, width: 100, height: 50, locked: false, visible: true, name: 'El', text: 'Hi' }));
    act(() => result.current.duplicateElement('1'));
    expect(result.current.elements).toHaveLength(2);
    expect(result.current.elements[1].x).toBe(30);
    expect(result.current.elements[1].name).toBe('El (copy)');
  });

  it('should undo and redo', () => {
    const { result } = renderHook(() => useElementsContext(), { wrapper: ElementsProvider });
    act(() => result.current.addElement({ id: '1', type: 'text', x: 0, y: 0, width: 100, height: 50, locked: false, visible: true, name: 'A' }));
    act(() => result.current.addElement({ id: '2', type: 'text', x: 0, y: 0, width: 100, height: 50, locked: false, visible: true, name: 'B' }));
    expect(result.current.elements).toHaveLength(2);
    expect(result.current.canUndo).toBe(true);
    act(() => result.current.undo());
    expect(result.current.elements).toHaveLength(1);
    expect(result.current.elements[0].name).toBe('A');
    act(() => result.current.redo());
    expect(result.current.elements).toHaveLength(2);
  });
});

describe('UIContext', () => {
  it('should have default values', () => {
    const { result } = renderHook(() => useUIContext(), { wrapper: UIProvider });
    expect(result.current.zoom).toBe(100);
    expect(result.current.bgColor).toBe('#ffffff');
    expect(result.current.activeTab).toBe('ai');
    expect(result.current.showGrid).toBe(false);
    expect(result.current.showTexture).toBe(false);
    expect(result.current.canvasSize).toEqual({ width: 595, height: 842 });
  });

  it('should update zoom', () => {
    const { result } = renderHook(() => useUIContext(), { wrapper: UIProvider });
    act(() => result.current.setZoom(150));
    expect(result.current.zoom).toBe(150);
  });

  it('should update activeTab', () => {
    const { result } = renderHook(() => useUIContext(), { wrapper: UIProvider });
    act(() => result.current.setActiveTab('elements'));
    expect(result.current.activeTab).toBe('elements');
  });
});

describe('AIContext', () => {
  it('should have default values', () => {
    const { result } = renderHook(() => useAIContext(), { wrapper: AIProvider });
    expect(result.current.generatedImage).toBeNull();
    expect(result.current.isGenerating).toBe(false);
    expect(result.current.apiSettings.provider).toBe('google');
    expect(result.current.generationHistory).toEqual([]);
    expect(result.current.aspectRatio).toBe('1:1');
    expect(result.current.negativePrompt).toBe('');
  });

  it('should add generation', () => {
    const { result } = renderHook(() => useAIContext(), { wrapper: AIProvider });
    act(() => result.current.addGeneration({ prompt: 'Test', imageUrl: 'data:image/png,test', provider: 'google' }));
    expect(result.current.generationHistory).toHaveLength(1);
    expect(result.current.generationHistory[0].prompt).toBe('Test');
  });

  it('should clear history', () => {
    const { result } = renderHook(() => useAIContext(), { wrapper: AIProvider });
    act(() => result.current.addGeneration({ prompt: 'Test', imageUrl: 'data:image/png,test', provider: 'google' }));
    act(() => result.current.clearHistory());
    expect(result.current.generationHistory).toHaveLength(0);
  });
});

describe('ToastContext', () => {
  it('should add toasts via hook', () => {
    const { result } = renderHook(() => useToast(), { wrapper: ToastProvider });
    expect(result.current.toasts).toHaveLength(0);
    act(() => result.current.addToast('success', 'Test toast'));
    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0].message).toBe('Test toast');
    expect(result.current.toasts[0].type).toBe('success');
  });

  it('should remove toast by id', () => {
    const { result } = renderHook(() => useToast(), { wrapper: ToastProvider });
    act(() => result.current.addToast('error', 'To remove'));
    const id = result.current.toasts[0].id;
    act(() => result.current.removeToast(id));
    expect(result.current.toasts).toHaveLength(0);
  });

  it('should render ToastContainer with toasts', () => {
    function TestHarness() {
      const { addToast, toasts } = useToast();
      return (
        <div>
          <button onClick={() => addToast('warning', 'Warning toast')}>Trigger</button>
          <ToastContainer />
        </div>
      );
    }

    render(
      <ToastProvider>
        <TestHarness />
      </ToastProvider>
    );

    expect(screen.queryByText('Warning toast')).toBeNull();
    fireEvent.click(screen.getByText('Trigger'));
    expect(screen.getByText('Warning toast')).toBeInTheDocument();
  });
});
