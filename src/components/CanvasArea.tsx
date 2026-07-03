import { ImagePlus, Sparkles, ZoomOut, ZoomIn, Loader2, Hand } from 'lucide-react';
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useElementsContext } from '../ElementsContext';
import { useUIContext } from '../UIContext';
import { useAIContext } from '../AIContext';
import { useToast } from '../ToastContext';
import { CanvasElementView } from './CanvasElementView';
import { ContextMenu, useContextMenu } from './ContextMenu';
import { useCanvasPan } from '../hooks/useCanvasPan';
import { useCanvasZoom } from '../hooks/useCanvasZoom';
import { useElementDrag } from '../hooks/useElementDrag';
import { useSmartGuides } from '../hooks/useSmartGuides';
import { generateWithPuter } from '../services/puter';
import { compressImage } from '../utils/compressImage';

/** Multi-select helper */
function isMultiEvent(e: MouseEvent | React.MouseEvent): boolean {
  return e.shiftKey;
}

export function CanvasArea() {
  const { generatedImage, isGenerating, canvasPrompt, setCanvasPrompt, setGeneratedImage, apiSettings, setLastError, addGeneration } = useAIContext();
  const { zoom, setZoom, bgColor, showGrid, showTexture, canvasSize, pan, setPan } = useUIContext();
  const { elements, setElements, selectedElementId, setSelectedElementId, removeElement, duplicateElement, updateElement, undo, redo } = useElementsContext();
  const { addToast } = useToast();

  // ─── Multi-select ────────────────────────────────
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const singleSelectedId = selectedElementId;
  const allSelectedIds = useMemo(() => {
    if (selectedIds.size > 0) return selectedIds;
    return singleSelectedId ? new Set([singleSelectedId]) : new Set<string>();
  }, [selectedIds, singleSelectedId]);

  const selectElement = useCallback((id: string | null, e?: MouseEvent | React.MouseEvent) => {
    if (e && isMultiEvent(e)) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        if (id === null) return new Set();
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
      if (id) setSelectedElementId(id);
    } else {
      setSelectedIds(new Set(id ? [id] : []));
      setSelectedElementId(id);
    }
  }, [setSelectedElementId]);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
    setSelectedElementId(null);
  }, [setSelectedElementId]);

  // ─── Hooks ───────────────────────────────────────
  const { isPanning, isSpacePressed, setIsSpacePressed, handlePanStart, handlePanMove, handlePanEnd } = useCanvasPan({ pan, setPan });
  const { zoomIn, zoomOut, zoomReset, handleWheelZoom } = useCanvasZoom(zoom, setZoom);

  const { guides, setGuides, computeGuides, clearGuides } = useSmartGuides();
  const { draggingId, resizing, startDrag, startResize, updateDrag, updateResize, endInteraction: endDragResize } = useElementDrag(elements, setElements, zoom);

  const { menuState, menuElement, menuIndex, handleContextMenu, closeMenu } = useContextMenu(elements);

  // inline text editing
  const [editingTextId, setEditingTextId] = useState<string | null>(null);

  // snap toggle
  const [snapEnabled, setSnapEnabled] = useState(true);

  // ─── Keyboard shortcuts ──────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        setIsSpacePressed(true);
      }
      if ((e.code === 'Delete' || e.code === 'Backspace') && e.target === document.body) {
        const ids = allSelectedIds;
        if (ids.size > 0) {
          ids.forEach(id => removeElement(id));
        }
      }
      if (e.code === 'Escape') { clearSelection(); closeMenu(); }
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
      }
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyD') {
        e.preventDefault();
        allSelectedIds.forEach(id => duplicateElement(id));
      }
      if (e.code === 'Equal' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); zoomIn(); }
      if (e.code === 'Minus' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); zoomOut(); }
      if (e.code === 'Digit0' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); zoomReset(); }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') { setIsSpacePressed(false); handlePanEnd(); }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [allSelectedIds, clearSelection, closeMenu, removeElement, duplicateElement, undo, redo, zoomIn, zoomOut, zoomReset, setIsSpacePressed, handlePanEnd]);

  // ─── Mouse event handlers ───────────────────────
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 2) return; // right-click handled by context menu
    clearSelection();
    if (e.button === 1 || isSpacePressed || (e.button === 0 && e.altKey)) {
      e.preventDefault();
      handlePanStart(e.clientX, e.clientY);
    }
  }, [clearSelection, isSpacePressed, handlePanStart]);

  const handleElementMouseDown = useCallback((e: React.MouseEvent, id: string) => {
    const el = elements.find(el => el.id === id);
    if (!el || el.locked || isSpacePressed) return;
    if (e.button === 2) return;
    e.stopPropagation();

    // Multi-select: if holding Shift, add/remove from set, else just select
    if (isMultiEvent(e)) {
      selectElement(id, e);
    } else if (!allSelectedIds.has(id)) {
      selectElement(id);
    }
    // Always start drag so the active element moves
    setSelectedElementId(id);
    startDrag(e, id);
  }, [elements, isSpacePressed, allSelectedIds, selectElement, setSelectedElementId, startDrag]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      handlePanMove(e.clientX, e.clientY);
    } else if (draggingId) {
      updateDrag(e.clientX, e.clientY, snapEnabled
        ? (x: number, y: number) => {
            const el = elements.find(el => el.id === draggingId);
            if (!el) return { x, y };
            const result = computeGuides(draggingId, x, y, el.width, el.height, elements, canvasSize.width, canvasSize.height, zoom / 100);
            if (result.guides.length > 0) setGuides(result.guides);
            return { x: result.x, y: result.y };
          }
        : undefined
      );
    } else if (resizing) {
      updateResize(e.clientX, e.clientY);
    }
  }, [isPanning, draggingId, resizing, snapEnabled, handlePanMove, updateDrag, updateResize, elements, computeGuides, canvasSize, zoom, setGuides, draggingId]);

  const handleMouseUp = useCallback(() => {
    handlePanEnd();
    endDragResize();
    clearGuides();
  }, [handlePanEnd, endDragResize, clearGuides]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      handleWheelZoom(e.deltaY);
    } else {
      setPan(prev => ({ x: prev.x - e.deltaX, y: prev.y - e.deltaY }));
    }
  }, [handleWheelZoom, setPan]);

  // ─── Magic Prompt ───────────────────────────────
  const handleMagicApply = useCallback(async () => {
    if (!canvasPrompt.trim()) return;
    try {
      let imageUrl: string | null = null;

      if (apiSettings.provider === 'puter') {
        imageUrl = await generateWithPuter(
          canvasPrompt,
          apiSettings.puterModel || 'openai/gpt-image-2',
          generatedImage,
        );
        if (!imageUrl) throw new Error('No image returned');
      } else {
        const response = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: canvasPrompt, referenceImage: generatedImage, provider: apiSettings.provider, apiKey: apiSettings.apiKey, endpointUrl: apiSettings.endpointUrl }),
        });
        if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || `Request failed (${response.status})`);
        const data = await response.json();
        imageUrl = data.imageUrl;
        if (!imageUrl) throw new Error('No image returned');
      }

      const compressed = await compressImage(imageUrl);
      setGeneratedImage(compressed);
      addGeneration({ prompt: canvasPrompt, imageUrl: compressed, provider: apiSettings.provider });
      setCanvasPrompt('');
      setLastError(null);
      addToast('success', 'Magic Prompt applied');
    } catch (error: any) {
      setLastError(error.message);
      addToast('error', error.message || 'Failed to apply magic prompt');
    }
  }, [canvasPrompt, generatedImage, apiSettings, setGeneratedImage, addGeneration, setCanvasPrompt, setLastError, addToast]);

  // ─── Toggle actions for context menu ────────────
  const toggleLock = useCallback((id: string) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, locked: !el.locked } : el));
  }, [setElements]);

  const toggleVisibility = useCallback((id: string) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, visible: !el.visible } : el));
  }, [setElements]);

  const moveUp = useCallback((index: number) => {
    if (index === 0) return;
    setElements(prev => {
      const n = [...prev];
      [n[index], n[index - 1]] = [n[index - 1], n[index]];
      return n;
    });
  }, [setElements]);

  const moveDown = useCallback((index: number) => {
    if (index === elements.length - 1) return;
    setElements(prev => {
      const n = [...prev];
      [n[index], n[index + 1]] = [n[index + 1], n[index]];
      return n;
    });
  }, [setElements, elements.length]);

  // ─── Canvas overlay elements ──────────────────────
  const renderedElements = useMemo(() =>
    [...elements].reverse().map((el) => (
      <React.Fragment key={el.id}>
        <CanvasElementView
          element={el}
          isSelected={allSelectedIds.has(el.id)}
          isLocked={!!el.locked}
          onMouseDown={handleElementMouseDown}
          onResizeStart={startResize}
          onDuplicate={duplicateElement}
          onRemove={removeElement}
          onTextEdit={(id, text) => updateElement(id, { text })}
          onTextDoubleClick={(id) => setEditingTextId(id)}
          editingTextId={editingTextId}
          setEditingTextId={setEditingTextId}
        />
      </React.Fragment>
    )),
    [elements, allSelectedIds, handleElementMouseDown, startResize, duplicateElement, removeElement, updateElement, editingTextId, setEditingTextId]
  );

  const guideLines = useMemo(() =>
    guides.map((g, i) => (
      <div key={i} className="absolute bg-primary-fixed z-50 pointer-events-none opacity-80"
        style={g.type === 'vertical' ? { left: g.position, top: 0, bottom: 0, width: 1 } : { top: g.position, left: 0, right: 0, height: 1 }}
      />
    )),
    [guides]
  );

  return (
    <main
      className={`flex-1 ml-[26rem] mr-72 bg-background relative overflow-hidden flex items-center justify-center ${isSpacePressed ? 'cursor-grab' : ''} ${isPanning ? 'cursor-grabbing' : ''}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      onContextMenu={(e) => handleContextMenu(e)}
    >
      <div
        className="transition-transform duration-75 ease-out flex items-center justify-center relative"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom / 100})` }}
      >
        <div
          id="banai-canvas"
          className="bg-white rounded-sm canvas-shadow relative flex flex-col items-center justify-center shrink-0 overflow-hidden transition-colors duration-200"
          style={{ width: canvasSize.width, height: canvasSize.height, backgroundColor: bgColor }}
        >
          {/* Grid Overlay */}
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none z-10" style={{
              backgroundImage: 'linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }} />
          )}

          {/* Texture Overlay */}
          {showTexture && (
            <div className="absolute inset-0 pointer-events-none z-10 opacity-30 mix-blend-overlay" style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")'
            }} />
          )}

          {/* Elements */}
          {renderedElements}

          {/* Smart Guides */}
          {guideLines}

          {/* Status: generating / empty */}
          {isGenerating ? (
            <div className="flex flex-col items-center justify-center text-surface-container-highest z-0">
              <Loader2 className="w-12 h-12 animate-spin mb-4" />
              <p className="font-body-lg uppercase tracking-widest font-bold">Generating...</p>
            </div>
          ) : generatedImage ? (
            <img src={generatedImage} alt="Generated Canvas" className="w-full h-full object-cover z-0" referrerPolicy="no-referrer" />
          ) : (
            <div className="text-center opacity-20 flex flex-col items-center z-0">
              <ImagePlus className="w-[80px] h-[80px] text-surface-container-highest mb-4" />
              <p className="font-body-lg text-surface-container-highest uppercase tracking-widest font-bold">Drag elements here</p>
            </div>
          )}
        </div>
      </div>

      {/* Context Menu */}
      {menuState && menuElement && (
        <ContextMenu
          x={menuState.x}
          y={menuState.y}
          element={menuElement}
          elementIndex={menuIndex}
          totalElements={elements.length}
          onClose={closeMenu}
          onDuplicate={duplicateElement}
          onRemove={removeElement}
          onToggleLock={toggleLock}
          onToggleVisibility={toggleVisibility}
          onMoveUp={(i) => { if (i > 0) setElements(prev => { const n = [...prev]; [n[i], n[i-1]] = [n[i-1], n[i]]; return n; }); }}
          onMoveDown={(i) => { if (i < elements.length - 1) setElements(prev => { const n = [...prev]; [n[i], n[i+1]] = [n[i+1], n[i]]; return n; }); }}
          onSelect={selectElement}
        />
      )}

      {/* Magic Prompt */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-3/4 max-w-2xl glass-panel bg-surface-container/90 border border-white/10 rounded-full px-6 py-3 flex items-center shadow-2xl z-20">
        <Sparkles className="text-primary-fixed mr-3 w-5 h-5 shrink-0" fill="currentColor" />
        <input className="bg-transparent border-none text-on-surface w-full focus:ring-0 font-body-md outline-none" placeholder="Magic Prompt: 'Add a neon halo to the subject'..." type="text"
          value={canvasPrompt} onChange={(e) => setCanvasPrompt(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleMagicApply(); }} />
        <button className="bg-primary-fixed-dim text-on-primary-fixed font-bold px-4 py-1.5 rounded-full text-label-sm hover:bg-primary-fixed transition-colors cursor-pointer shrink-0 disabled:opacity-50"
          onClick={handleMagicApply} disabled={!canvasPrompt.trim() || isGenerating}>
          {isGenerating ? 'Generating...' : 'Apply'}
        </button>
      </div>

      {/* Canvas Controls */}
      <div className="fixed bottom-16 right-[20rem] flex gap-2 bg-surface-container-high/90 backdrop-blur rounded-full p-2 border border-white/5 shadow-lg z-50">
        <button className={`p-2 rounded-full transition-colors cursor-pointer ${isSpacePressed ? 'bg-primary-fixed text-on-primary-fixed' : 'hover:bg-surface-variant text-on-surface'}`}
          onClick={() => setIsSpacePressed(s => !s)} title="Pan tool (Space or Middle Click)">
          <Hand className="w-5 h-5" />
        </button>
        <button className="p-2 hover:bg-surface-variant rounded-full text-on-surface transition-colors cursor-pointer" onClick={zoomOut}>
          <ZoomOut className="w-5 h-5" />
        </button>
        <div className="flex items-center px-2 text-label-md font-bold text-on-surface min-w-12 justify-center cursor-pointer hover:text-primary-fixed transition-colors"
          onClick={() => { setZoom(100); setPan({ x: 0, y: 0 }); }} title="Reset View">
          {zoom}%
        </div>
        <button className="p-2 hover:bg-surface-variant rounded-full text-on-surface transition-colors cursor-pointer" onClick={zoomIn}>
          <ZoomIn className="w-5 h-5" />
        </button>
        {/* Snap toggle */}
        <div className="w-[1px] bg-white/10 mx-1" />
        <button
          className={`px-2 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${snapEnabled ? 'bg-primary-fixed/20 text-primary-fixed' : 'text-on-surface-variant hover:text-on-surface'}`}
          onClick={() => setSnapEnabled(s => !s)}
          title="Toggle Smart Snap"
        >
          Snap {snapEnabled ? 'ON' : 'OFF'}
        </button>
      </div>
    </main>
  );
}
