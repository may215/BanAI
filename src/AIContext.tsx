import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Provider = 'google' | 'openai' | 'local' | 'puter';

export interface ApiSettings {
  provider: Provider;
  apiKey: string;
  endpointUrl: string;
  puterModel?: string;
}

export interface GenerationRecord {
  id: string;
  prompt: string;
  imageUrl: string;
  timestamp: number;
  provider: Provider;
  style?: string;
}

interface AIContextType {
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
  selectedTemplateIndex: number | null;
  setSelectedTemplateIndex: (index: number | null) => void;
  lastError: string | null;
  setLastError: (error: string | null) => void;
  generationHistory: GenerationRecord[];
  addGeneration: (record: Omit<GenerationRecord, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  aspectRatio: string;
  setAspectRatio: (ratio: string) => void;
  negativePrompt: string;
  setNegativePrompt: (prompt: string) => void;
}

const AIContext = createContext<AIContextType | undefined>(undefined);

const API_STORAGE_KEY = 'banai_api_settings';
const HISTORY_STORAGE_KEY = 'banai_gen_history';
const MAX_HISTORY = 20;

function loadApiSettings(): ApiSettings {
  try {
    const saved = localStorage.getItem(API_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return { provider: 'puter', apiKey: '', endpointUrl: 'http://localhost:8080/v1/images/generations' };
}

function loadHistory(): GenerationRecord[] {
  try {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return [];
}

export function AIProvider({ children }: { children: ReactNode }) {
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [canvasPrompt, setCanvasPrompt] = useState<string>('');
  const [apiSettings, setApiSettingsState] = useState<ApiSettings>(loadApiSettings);
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState<number | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [generationHistory, setGenerationHistory] = useState<GenerationRecord[]>(loadHistory);
  const [aspectRatio, setAspectRatio] = useState<string>('1:1');
  const [negativePrompt, setNegativePrompt] = useState<string>('');

  const setApiSettings = (settings: ApiSettings) => {
    setApiSettingsState(settings);
    localStorage.setItem(API_STORAGE_KEY, JSON.stringify(settings));
  };

  const addGeneration = (record: Omit<GenerationRecord, 'id' | 'timestamp'>) => {
    const entry: GenerationRecord = {
      ...record,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      timestamp: Date.now(),
    };
    setGenerationHistory(prev => {
      const next = [entry, ...prev];
      const trimmed = next.slice(0, MAX_HISTORY);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
      } catch (e) {}
      return trimmed;
    });
  };

  const clearHistory = () => {
    setGenerationHistory([]);
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  };

  return (
    <AIContext.Provider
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
        selectedTemplateIndex,
        setSelectedTemplateIndex,
        lastError,
        setLastError,
        generationHistory,
        addGeneration,
        clearHistory,
        aspectRatio,
        setAspectRatio,
        negativePrompt,
        setNegativePrompt,
      }}
    >
      {children}
    </AIContext.Provider>
  );
}

export function useAIContext() {
  const context = useContext(AIContext);
  if (context === undefined) {
    throw new Error('useAIContext must be used within an AIProvider');
  }
  return context;
}
