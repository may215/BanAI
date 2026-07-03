import React, { createContext, useContext, useState, useCallback, useRef, useEffect, ReactNode } from 'react';

export interface CanvasElement {
  id: string;
  type: 'image' | 'text';
  src?: string;
  text?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  locked: boolean;
  visible: boolean;
  name: string;
  zIndex?: number;
  opacity?: number;
  rotation?: number;
  fontSize?: number;
  fontFamily?: string;
  fontColor?: string;
  fontWeight?: 'normal' | 'bold';
  textAlign?: 'left' | 'center' | 'right';
  blendMode?: string;
  imageFit?: 'cover' | 'contain' | 'fill';
}

interface UndoEntry {
  elements: CanvasElement[];
  selectedElementId: string | null;
}

interface ElementsContextType {
  elements: CanvasElement[];
  setElements: React.Dispatch<React.SetStateAction<CanvasElement[]>>;
  selectedElementId: string | null;
  setSelectedElementId: (id: string | null) => void;
  addElement: (element: CanvasElement) => void;
  updateElement: (id: string, updates: Partial<CanvasElement>) => void;
  removeElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const STORAGE_KEY = 'banai_canvas_state';
const MAX_UNDO = 50;

function loadSavedState(): { elements: CanvasElement[] } | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.elements)) {
        return { elements: parsed.elements };
      }
    }
  } catch (e) {}
  return null;
}

function saveState(elements: CanvasElement[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ elements }));
  } catch (e) {
    // localStorage quota exceeded - could fall back to IndexedDB later
    console.warn('Failed to save canvas state to localStorage:', e);
  }
}

const ElementsContext = createContext<ElementsContextType | undefined>(undefined);

let elementIdCounter = Date.now();

function generateId(): string {
  elementIdCounter++;
  return elementIdCounter.toString(36);
}

export function ElementsProvider({ children }: { children: ReactNode }) {
  const saved = useRef(loadSavedState());
  const [elements, setElements] = useState<CanvasElement[]>(saved.current?.elements || []);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  // Undo/redo history
  const [history, setHistory] = useState<UndoEntry[]>([]);
  const [future, setFuture] = useState<UndoEntry[]>([]);
  const isUndoingRedoing = useRef(false);

  // Persist to localStorage on element changes
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveState(elements);
    }, 500);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [elements]);

  const pushHistory = useCallback((prevElements: CanvasElement[], prevSelectedId: string | null) => {
    if (isUndoingRedoing.current) return;
    setHistory(h => {
      const entry: UndoEntry = { elements: prevElements, selectedElementId: prevSelectedId };
      const next = [...h, entry];
      if (next.length > MAX_UNDO) next.shift();
      return next;
    });
    setFuture([]);
  }, []);

  const addElement = useCallback((element: CanvasElement) => {
    setElements(prev => {
      pushHistory(prev, selectedElementId);
      return [...prev, element];
    });
  }, [pushHistory, selectedElementId]);

  const updateElement = useCallback((id: string, updates: Partial<CanvasElement>) => {
    setElements(prev => {
      pushHistory(prev, selectedElementId);
      return prev.map(el => el.id === id ? { ...el, ...updates } : el);
    });
  }, [pushHistory, selectedElementId]);

  const removeElement = useCallback((id: string) => {
    setElements(prev => {
      pushHistory(prev, selectedElementId);
      return prev.filter(el => el.id !== id);
    });
    setSelectedElementId(prev => prev === id ? null : prev);
  }, [pushHistory, selectedElementId]);

  const duplicateElement = useCallback((id: string) => {
    setElements(prev => {
      const el = prev.find(e => e.id === id);
      if (!el) return prev;
      pushHistory(prev, selectedElementId);
      const newEl: CanvasElement = {
        ...el,
        id: generateId(),
        name: el.name + ' (copy)',
        x: el.x + 20,
        y: el.y + 20,
      };
      return [...prev, newEl];
    });
  }, [pushHistory, selectedElementId]);

  const undo = useCallback(() => {
    setHistory(h => {
      if (h.length === 0) return h;
      isUndoingRedoing.current = true;
      const entry = h[h.length - 1];
      const rest = h.slice(0, -1);
      setElements(prev => {
        setFuture(f => [...f, { elements: prev, selectedElementId }]);
        return entry.elements;
      });
      setSelectedElementId(entry.selectedElementId);
      setTimeout(() => { isUndoingRedoing.current = false; }, 0);
      return rest;
    });
  }, [selectedElementId]);

  const redo = useCallback(() => {
    setFuture(f => {
      if (f.length === 0) return f;
      isUndoingRedoing.current = true;
      const entry = f[f.length - 1];
      const rest = f.slice(0, -1);
      setElements(prev => {
        setHistory(h => [...h, { elements: prev, selectedElementId }]);
        return entry.elements;
      });
      setSelectedElementId(entry.selectedElementId);
      setTimeout(() => { isUndoingRedoing.current = false; }, 0);
      return rest;
    });
  }, [selectedElementId]);

  // Wrap setElements to track history on direct calls
  const setElementsWithHistory: React.Dispatch<React.SetStateAction<CanvasElement[]>> = useCallback((action) => {
    if (typeof action === 'function') {
      setElements(prev => {
        pushHistory(prev, selectedElementId);
        return action(prev);
      });
    } else {
      pushHistory(elements, selectedElementId);
      setElements(action);
    }
  }, [pushHistory, selectedElementId, elements]);

  return (
    <ElementsContext.Provider
      value={{
        elements,
        setElements: setElementsWithHistory,
        selectedElementId,
        setSelectedElementId,
        addElement,
        updateElement,
        removeElement,
        duplicateElement,
        undo,
        redo,
        canUndo: history.length > 0,
        canRedo: future.length > 0,
      }}
    >
      {children}
    </ElementsContext.Provider>
  );
}

export function useElementsContext() {
  const context = useContext(ElementsContext);
  if (context === undefined) {
    throw new Error('useElementsContext must be used within an ElementsProvider');
  }
  return context;
}
