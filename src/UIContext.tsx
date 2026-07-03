import React, { createContext, useContext, useState, ReactNode } from 'react';

interface UIContextType {
  isSettingsOpen: boolean;
  setIsSettingsOpen: (isOpen: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  zoom: number;
  setZoom: (zoom: number) => void;
  pan: { x: number; y: number };
  setPan: (pan: { x: number; y: number }) => void;
  bgColor: string;
  setBgColor: (color: string) => void;
  showGrid: boolean;
  setShowGrid: (show: boolean) => void;
  showTexture: boolean;
  setShowTexture: (show: boolean) => void;
  canvasSize: { width: number; height: number };
  setCanvasSize: (size: { width: number; height: number }) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

const UI_STORAGE_KEY = 'banai_ui_state';

function loadUIState(): Partial<UIContextType> | null {
  try {
    const saved = localStorage.getItem(UI_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch (e) {}
  return null;
}

function saveUIState(state: Partial<UIContextType>) {
  try {
    localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

export function UIProvider({ children }: { children: ReactNode }) {
  const saved = loadUIState();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>(saved?.activeTab || 'ai');
  const [zoom, setZoom] = useState<number>(saved?.zoom || 100);
  const [pan, setPan] = useState<{ x: number; y: number }>(saved?.pan || { x: 0, y: 0 });
  const [bgColor, setBgColor] = useState<string>(saved?.bgColor || '#ffffff');
  const [showGrid, setShowGrid] = useState<boolean>(saved?.showGrid || false);
  const [showTexture, setShowTexture] = useState<boolean>(saved?.showTexture || false);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>(
    saved?.canvasSize || { width: 595, height: 842 }
  );

  // Persist UI state changes
  const persist = () => {
    setTimeout(() => {
      saveUIState({ activeTab, zoom, bgColor, showGrid, showTexture, canvasSize });
    }, 0);
  };

  return (
    <UIContext.Provider
      value={{
        isSettingsOpen,
        setIsSettingsOpen,
        activeTab,
        setActiveTab,
        zoom,
        setZoom,
        pan,
        setPan,
        bgColor,
        setBgColor,
        showGrid,
        setShowGrid,
        showTexture,
        setShowTexture,
        canvasSize,
        setCanvasSize,
      }}
    >
      {children}
    </UIContext.Provider>
  );
}

export function useUIContext() {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUIContext must be used within a UIProvider');
  }
  return context;
}
