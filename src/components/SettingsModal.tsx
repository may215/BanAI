import { X, Check } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { useUIContext } from '../UIContext';
import { useAIContext, Provider } from '../AIContext';
import { PUTER_MODELS } from '../services/puter';

const PROVIDERS: Provider[] = ['puter', 'google', 'openai', 'local'];

export function SettingsModal() {
  const { isSettingsOpen, setIsSettingsOpen } = useUIContext();
  const { apiSettings, setApiSettings } = useAIContext();
  
  const [localSettings, setLocalSettings] = useState(apiSettings);
  
  useEffect(() => {
    if (isSettingsOpen) {
      setLocalSettings(apiSettings);
    }
  }, [isSettingsOpen, apiSettings]);

  // Close on Escape
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') setIsSettingsOpen(false);
  }, [setIsSettingsOpen]);

  useEffect(() => {
    if (isSettingsOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isSettingsOpen, handleKeyDown]);

  if (!isSettingsOpen) return null;

  const handleSave = () => {
    setApiSettings(localSettings);
    setIsSettingsOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-surface-container border border-white/10 rounded-xl w-full max-w-md p-md shadow-2xl relative">
        <button 
          className="absolute top-4 right-4 text-on-surface-variant hover:text-white transition-colors"
          onClick={() => setIsSettingsOpen(false)}
        >
          <X className="w-5 h-5" />
        </button>
        
        <h2 className="font-headline-lg-mobile text-primary-fixed mb-6">AI Settings</h2>
        
        <div className="space-y-4">
          <div>
            <label className="font-label-md text-on-surface-variant mb-2 block">Provider</label>
            <div className="grid grid-cols-4 gap-2">
              {(['puter', 'google', 'openai', 'local'] as Provider[]).map((prov) => (
                <button
                  key={prov}
                  className={`py-2 px-3 rounded-lg border text-sm font-medium capitalize transition-colors ${
                    localSettings.provider === prov 
                      ? 'bg-primary-fixed/20 border-primary-fixed text-primary-fixed'
                      : 'bg-surface border-white/10 text-on-surface-variant hover:bg-surface-bright'
                  }`}
                  onClick={() => setLocalSettings({ ...localSettings, provider: prov })}
                >
                  {prov}
                </button>
              ))}
            </div>
          </div>

          {/* Puter model selector */}
          {localSettings.provider === 'puter' && (
            <div>
              <label className="font-label-md text-on-surface-variant mb-2 block">Model</label>
              <select
                className="w-full bg-surface border border-outline-variant rounded-lg p-3 text-body-md focus:ring-1 focus:ring-primary-fixed focus:border-primary-fixed outline-none transition-all"
                value={localSettings.puterModel || 'openai/gpt-image-2'}
                onChange={(e) => setLocalSettings({ ...localSettings, puterModel: e.target.value })}
              >
                {PUTER_MODELS.map(m => (
                  <option key={m.id} value={m.id}>{m.name} — {m.desc}</option>
                ))}
              </select>
              <p className="text-xs text-on-surface-variant mt-2">Powered by Puter.js — no API key needed. Users authenticate with their own Puter account.</p>
            </div>
          )}

          <div>
            <label className="font-label-md text-on-surface-variant mb-2 block">API Key</label>
            <input
              type="password"
              className="w-full bg-surface border border-outline-variant rounded-lg p-3 text-body-md focus:ring-1 focus:ring-primary-fixed focus:border-primary-fixed outline-none transition-all"
              placeholder={localSettings.provider === 'google' ? "Leave empty for default app key" : "Enter API Key..."}
              value={localSettings.apiKey}
              onChange={(e) => setLocalSettings({ ...localSettings, apiKey: e.target.value })}
            />
          </div>

          {(localSettings.provider === 'local' || localSettings.provider === 'openai') && (
            <div>
              <label className="font-label-md text-on-surface-variant mb-2 block">
                Endpoint URL {localSettings.provider === 'openai' && '(Optional)'}
              </label>
              <input
                type="text"
                className="w-full bg-surface border border-outline-variant rounded-lg p-3 text-body-md focus:ring-1 focus:ring-primary-fixed focus:border-primary-fixed outline-none transition-all"
                placeholder={localSettings.provider === 'openai' ? "https://api.openai.com/v1/images/generations" : "http://localhost:8080/v1/images/generations"}
                value={localSettings.endpointUrl}
                onChange={(e) => setLocalSettings({ ...localSettings, endpointUrl: e.target.value })}
              />
            </div>
          )}
        </div>
        
        <div className="mt-8 flex justify-end gap-3">
          <button 
            className="px-4 py-2 rounded-lg text-on-surface-variant hover:bg-surface-variant transition-colors"
            onClick={() => setIsSettingsOpen(false)}
          >
            Cancel
          </button>
          <button 
            className="px-4 py-2 rounded-lg bg-primary-fixed text-on-primary-fixed font-bold hover:scale-105 transition-transform flex items-center gap-2"
            onClick={handleSave}
          >
            <Check className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
