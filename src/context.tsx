import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Provider = 'google' | 'openai' | 'local';

export interface ApiSettings {
  provider: Provider;
  apiKey: string;
  endpointUrl: string;
}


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
}

interface AppContextType {
  generatedImage: string | null;
  setGeneratedImage: (img: string | null) => void;
  referenceImage: string | null;
  setReferenceImage: (img: string | null) => void;
  isGenerating: boolean;
  setIsGenerating: (generating: boolean) => void;
  canvasPrompt: string;
  setCanvasPrompt: (prompt: string) => void;
  apiSettings: ApiSettings;
  setApiSettings: (settings: ApiSettings) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (isOpen: boolean) => void;
  selectedTemplateIndex: number | null;
  setSelectedTemplateIndex: (index: number | null) => void;
  zoom: number;
  setZoom: (zoom: number) => void;
  bgColor: string;
  setBgColor: (color: string) => void;
  showGrid: boolean;
  setShowGrid: (show: boolean) => void;
  showTexture: boolean;
  setShowTexture: (show: boolean) => void;
  canvasSize: { width: number; height: number };
  setCanvasSize: (size: { width: number; height: number }) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;

  elements: CanvasElement[];
  setElements: React.Dispatch<React.SetStateAction<CanvasElement[]>>;
  selectedElementId: string | null;
  setSelectedElementId: (id: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [canvasPrompt, setCanvasPrompt] = useState<string>('');
  
  const [apiSettings, setApiSettingsState] = useState<ApiSettings>(() => {
    const saved = localStorage.getItem('banana_api_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return { provider: 'google', apiKey: '', endpointUrl: 'http://localhost:8080/v1/images/generations' };
  });

  const setApiSettings = (settings: ApiSettings) => {
    setApiSettingsState(settings);
    localStorage.setItem('banana_api_settings', JSON.stringify(settings));
  };

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState<number | null>(null);
  
  // Canvas State
  const [zoom, setZoom] = useState<number>(100);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [showTexture, setShowTexture] = useState<boolean>(false);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({ width: 595, height: 842 });
  const [activeTab, setActiveTab] = useState<string>('ai');

  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);


  return (
    <AppContext.Provider
      value={{
        generatedImage,
        setGeneratedImage,
        referenceImage,
        setReferenceImage,
        isGenerating,
        setIsGenerating,
        canvasPrompt,
        setCanvasPrompt,
        apiSettings,
        setApiSettings,
        isSettingsOpen,
        setIsSettingsOpen,
        selectedTemplateIndex,
        setSelectedTemplateIndex,
        zoom,
        setZoom,
        bgColor,
        setBgColor,
        showGrid,
        setShowGrid,
        showTexture,
        setShowTexture,
        canvasSize,
        setCanvasSize,
        
        activeTab,
        setActiveTab,
        elements,
        setElements,
        selectedElementId,
        setSelectedElementId
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
