import { Sparkles, Zap, Loader2, Upload, X, Clock } from 'lucide-react';
import React, { useState, useRef } from 'react';
import { useElementsContext } from '../../ElementsContext';
import { useUIContext } from '../../UIContext';
import { useAIContext } from '../../AIContext';
import { useToast } from '../../ToastContext';
import { generateWithPuter } from '../../services/puter';
import casesData from '../../cases.json';

export function AIPanel() {
  const { setGeneratedImage, isGenerating, setIsGenerating, apiSettings, referenceImage, setReferenceImage, setLastError, addGeneration, generationHistory, aspectRatio, setAspectRatio, negativePrompt, setNegativePrompt } = useAIContext();
  const { setActiveTab } = useUIContext();
  const { setElements } = useElementsContext();
  const { addToast } = useToast();

  const [prompt, setPrompt] = useState(() => {
    const pending = sessionStorage.getItem('banai_pending_prompt');
    if (pending) {
      sessionStorage.removeItem('banai_pending_prompt');
      return pending;
    }
    return '';
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const templates = casesData;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result as string);
        addToast('info', 'Reference image loaded');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setLastError(null);
    try {
      let imageUrl: string | null = null;

      if (apiSettings.provider === 'puter') {
        // Use Puter.js directly — no server round-trip, no API key needed
        imageUrl = await generateWithPuter(
          prompt,
          apiSettings.puterModel || 'openai/gpt-image-2',
          referenceImage,
        );
        if (!imageUrl) throw new Error('No image returned from Puter');
      } else {
        // Use server-side provider (Google / OpenAI / Local)
        const response = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            prompt,
            negativePrompt: negativePrompt || undefined,
            aspectRatio,
            referenceImage,
            provider: apiSettings.provider,
            apiKey: apiSettings.apiKey,
            endpointUrl: apiSettings.endpointUrl
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || `Request failed (${response.status})`);
        }

        const data = await response.json();
        imageUrl = data.imageUrl;
        if (!imageUrl) throw new Error('No image returned from server');
      }

      // Handle successful result
      setGeneratedImage(imageUrl);
      addGeneration({ prompt, imageUrl, provider: apiSettings.provider });
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      setElements(prev => [{ 
        id, type: 'image', src: imageUrl!, x: 0, y: 0, width: 595, height: 842, 
        locked: false, visible: true, name: 'Generated Image', zIndex: 0 
      }, ...prev]);
      setPrompt('');
      addToast('success', 'Image generated successfully');
    } catch (err: any) {
      console.error(err);
      setLastError(err.message || 'Failed to generate image');
      addToast('error', err.message || 'Failed to generate image');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30 overflow-y-auto px-md py-lg">
      <h2 className="font-headline-lg text-[20px] text-primary-fixed mb-md flex items-center gap-2">
        <Sparkles fill="currentColor" className="w-6 h-6" />
        AI Image Studio
      </h2>
      <div className="space-y-md">
        {/* Reference Image */}
        <div className="group">
          <label className="font-label-md text-label-md text-on-surface-variant mb-2 block">Reference Image (Optional)</label>
          {referenceImage ? (
            <>
              <div className="relative w-full aspect-square bg-surface-container rounded-xl overflow-hidden mb-2 border border-outline-variant">
                <img src={referenceImage} alt="Reference" className="w-full h-full object-cover" />
                <button className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-black/70 transition-colors"
                  onClick={() => setReferenceImage(null)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex gap-2 mb-4">
                <button className="flex-1 bg-surface-variant text-on-surface text-xs py-2 rounded-lg hover:bg-primary/20 transition-colors border border-white/5"
                  onClick={() => setPrompt("Remove the background of the main subject and replace it with a pure white background, keeping the subject perfectly intact and maintaining its original lighting.")}>
                  Remove BG
                </button>
                <button className="flex-1 bg-surface-variant text-on-surface text-xs py-2 rounded-lg hover:bg-primary/20 transition-colors border border-white/5"
                  onClick={() => setPrompt("Replace the background with a cinematic cyberpunk city street at night, keeping the main subject unchanged but blending the lighting to match the new environment.")}>
                  Change BG
                </button>
              </div>
            </>
          ) : (
            <div className="w-full aspect-square bg-surface-container border border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-surface-variant/50 transition-colors mb-4 group"
              onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-8 h-8 text-on-surface-variant mb-2 group-hover:text-primary-fixed transition-colors" />
              <p className="text-sm text-on-surface-variant group-hover:text-primary-fixed transition-colors">Upload an image</p>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
            </div>
          )}
        </div>

        {/* Aspect Ratio */}
        <div>
          <label className="font-label-md text-label-md text-on-surface-variant mb-2 block">Aspect Ratio</label>
          <div className="flex gap-2 flex-wrap">
            {['1:1', '4:3', '16:9', '9:16', '3:4'].map(ratio => (
              <button key={ratio}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  aspectRatio === ratio ? 'bg-primary-fixed/20 border-primary-fixed text-primary-fixed' : 'bg-surface border-outline-variant text-on-surface-variant hover:bg-surface-bright'
                }`}
                onClick={() => setAspectRatio(ratio)}>
                {ratio}
              </button>
            ))}
          </div>
        </div>

        {/* Prompt */}
        <div className="group">
          <label className="font-label-md text-label-md text-on-surface-variant mb-2 block">Prompt</label>
          <textarea className="w-full bg-background border border-outline-variant rounded-xl p-md text-body-md focus:ring-1 focus:ring-primary-fixed focus:border-primary-fixed transition-all outline-none resize-none h-32"
            placeholder="Describe your creative vision..."
            value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        </div>

        {/* Negative Prompt */}
        <div className="group">
          <label className="font-label-md text-label-md text-on-surface-variant mb-2 block">Negative Prompt (Optional)</label>
          <input className="w-full bg-background border border-outline-variant rounded-xl p-md text-body-md focus:ring-1 focus:ring-primary-fixed focus:border-primary-fixed transition-all outline-none"
            placeholder="What to avoid in the generation..."
            value={negativePrompt} onChange={(e) => setNegativePrompt(e.target.value)} type="text" />
        </div>

        {/* Generation History */}
        {generationHistory.length > 0 && (
          <div className="pt-lg border-t border-white/5">
            <div className="flex justify-between items-center mb-md">
              <h3 className="font-label-md text-on-surface flex items-center gap-2">
                <Clock className="w-4 h-4" /> Recent Generations
              </h3>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {generationHistory.slice(0, 6).map(gen => (
                <div key={gen.id} className="w-16 h-16 rounded-lg overflow-hidden shrink-0 cursor-pointer border border-white/10 hover:border-primary-fixed transition-colors"
                  onClick={() => setGeneratedImage(gen.imageUrl)} title={gen.prompt}>
                  <img src={gen.imageUrl} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}

        <button className="w-full ai-shimmer text-on-primary-fixed font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(226,198,15,0.3)] transition-shadow cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleGenerate} disabled={isGenerating || !prompt.trim()}>
          {isGenerating ? (<Loader2 className="w-5 h-5 animate-spin" />) : (<Zap fill="currentColor" className="w-5 h-5" />)}
          {isGenerating ? 'Generating...' : 'Generate Design'}
        </button>

        {/* Style Templates */}
        <div className="pt-lg">
          <div className="flex justify-between items-center mb-md">
            <h3 className="font-label-md text-on-surface">Style Templates</h3>
            <span className="text-secondary font-label-sm cursor-pointer hover:underline" onClick={() => setActiveTab('templates')}>View all 100 cases</span>
          </div>
          <div className="grid grid-cols-2 gap-sm">
            {templates.slice(0, 4).map((template: any, i: number) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer" onClick={() => setPrompt(template.prompt)}>
                <div className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                  style={{ backgroundImage: `url('${template.url}')` }} />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
                  <Zap className="text-white w-6 h-6 mb-1" />
                  <span className="text-white text-xs font-medium">{template.style}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
