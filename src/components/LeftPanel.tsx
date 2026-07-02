import { Sparkles, Zap, Plus, Loader2, Image as ImageIcon, Upload, X, Layers, Eye, EyeOff, Lock, Unlock, GripVertical, Trash2, LayoutTemplate, Columns, LayoutGrid, Smartphone, BookOpen, Square, PanelsTopLeft, GalleryHorizontal, FileText } from 'lucide-react';
import React, { useState, useRef } from 'react';
import { useAppContext } from '../context';
import casesData from '../cases.json';
import layoutTemplates from '../layoutTemplates.json';

export function LeftPanel() {
  const { setGeneratedImage, isGenerating, setIsGenerating, apiSettings, activeTab, setActiveTab, referenceImage, setReferenceImage, elements, setElements, selectedElementId, setSelectedElementId } = useAppContext();
  const [prompt, setPrompt] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const templates = casesData;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt,
          referenceImage,
          provider: apiSettings.provider,
          apiKey: apiSettings.apiKey,
          endpointUrl: apiSettings.endpointUrl
        }),
      });
      const data = await response.json();
      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        setElements([{ id: Date.now().toString(), type: 'image', src: data.imageUrl, x: 0, y: 0, width: 595, height: 842, locked: false, visible: true, name: 'Generated Image', zIndex: 0 }, ...elements]);
      } else {
        console.error('Failed to generate image', data.error);
        alert(`Failed to generate image: ${data.error}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  
  const toggleVisibility = (id: string) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, visible: !el.visible } : el));
  };

  const toggleLock = (id: string) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, locked: !el.locked } : el));
  };

  const deleteElement = (id: string) => {
    setElements(prev => prev.filter(el => el.id !== id));
    if (selectedElementId === id) setSelectedElementId(null);
  };

  const moveElement = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === elements.length - 1)) return;
    const newElements = [...elements];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newElements[index], newElements[swapIndex]] = [newElements[swapIndex], newElements[index]];
    // fix zIndex
    // zIndex is handled by array order during render
    setElements(newElements);
  };

  if (activeTab === 'elements') {
    return (
      <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30 overflow-y-auto px-md py-lg flex flex-col">
        <h2 className="font-headline-lg text-[20px] text-primary-fixed mb-md flex items-center gap-2">
          <Layers className="w-6 h-6" />
          Layers
        </h2>
        {elements.length === 0 ? (
          <div className="text-on-surface-variant p-6 bg-surface-container rounded-xl border border-white/5 text-center mt-4">
            <p className="text-sm">No elements on canvas.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {elements.map((el, index) => (
              <div 
                key={el.id} 
                className={`flex items-center gap-2 p-2 rounded-lg border ${selectedElementId === el.id ? 'bg-primary-fixed/10 border-primary-fixed' : 'bg-surface-container border-white/5'} transition-colors cursor-pointer`}
                onClick={() => setSelectedElementId(el.id)}
              >
                <div className="flex flex-col gap-1">
                  <button onClick={(e) => { e.stopPropagation(); moveElement(index, 'up'); }} className="text-on-surface-variant hover:text-on-surface disabled:opacity-30" disabled={index === 0}>
                    <GripVertical className="w-3 h-3 rotate-90" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); moveElement(index, 'down'); }} className="text-on-surface-variant hover:text-on-surface disabled:opacity-30" disabled={index === elements.length - 1}>
                    <GripVertical className="w-3 h-3 rotate-90" />
                  </button>
                </div>
                
                {el.type === 'image' && el.src ? (
                  <div className="w-10 h-10 rounded bg-black overflow-hidden shrink-0">
                    <img src={el.src} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded bg-surface-variant flex items-center justify-center shrink-0 text-xs font-bold text-on-surface">
                    TXT
                  </div>
                )}
                
                <div className="flex-1 truncate text-sm font-medium text-on-surface">
                  {el.name || `Layer ${elements.length - index}`}
                </div>
                
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); toggleLock(el.id); }} className="p-1 text-on-surface-variant hover:text-on-surface">
                    {el.locked ? <Lock className="w-4 h-4 text-secondary" /> : <Unlock className="w-4 h-4" />}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); toggleVisibility(el.id); }} className="p-1 text-on-surface-variant hover:text-on-surface">
                    {el.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-on-surface-variant/50" />}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); deleteElement(el.id); }} className="p-1 text-error hover:text-error/80">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    );
  }

  
  const getLayoutIcon = (iconName: string) => {
    switch (iconName) {
      case 'bento': return <PanelsTopLeft className="w-6 h-6 text-primary-fixed" />;
      case 'hero': return <LayoutTemplate className="w-6 h-6 text-primary-fixed" />;
      case 'split': return <Columns className="w-6 h-6 text-primary-fixed" />;
      case 'grid': return <LayoutGrid className="w-6 h-6 text-primary-fixed" />;
      case 'magazine': return <FileText className="w-6 h-6 text-primary-fixed" />;
      case 'mobile': return <Smartphone className="w-6 h-6 text-primary-fixed" />;
      case 'comic': return <LayoutGrid className="w-6 h-6 text-primary-fixed" />;
      case 'brochure': return <BookOpen className="w-6 h-6 text-primary-fixed" />;
      case 'polaroid': return <Square className="w-6 h-6 text-primary-fixed" />;
      case 'carousel': return <GalleryHorizontal className="w-6 h-6 text-primary-fixed" />;
      default: return <LayoutTemplate className="w-6 h-6 text-primary-fixed" />;
    }
  };

  if (activeTab === 'layouts') {
    return (
      <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30 overflow-y-auto px-md py-lg flex flex-col">
        <h2 className="font-headline-lg text-[20px] text-primary-fixed mb-md flex items-center gap-2">
          <LayoutTemplate className="w-6 h-6" />
          Layout Presets
        </h2>
        <p className="text-on-surface-variant text-sm mb-4">Start your design with these AI-generated layout structures.</p>
        
        <div className="flex flex-col gap-3">
          {layoutTemplates.map((template, i) => (
            <div 
              key={i} 
              className="bg-surface-container hover:bg-surface-variant/50 border border-white/5 rounded-xl p-3 cursor-pointer transition-colors group flex items-start gap-3"
              onClick={() => {
                setPrompt(template.prompt);
                setActiveTab('ai');
              }}
            >
              <div className="bg-surface-variant rounded-lg p-2 group-hover:scale-110 transition-transform shrink-0">
                {getLayoutIcon(template.icon)}
              </div>
              <div className="flex flex-col">
                <span className="text-on-surface font-label-md">{template.name}</span>
                <span className="text-on-surface-variant text-xs line-clamp-2 mt-1">{template.prompt}</span>
              </div>
            </div>
          ))}
        </div>
      </aside>
    );
  }

  if (activeTab === 'templates') {
    return (
      <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30 overflow-y-auto px-md py-lg">
        <h2 className="font-headline-lg text-[20px] text-primary-fixed mb-md flex items-center gap-2">
          <ImageIcon className="w-6 h-6" />
          Style Templates
        </h2>
        <div className="grid grid-cols-2 gap-sm">
          {templates.map((template, i) => (
            <div 
              key={i} 
              className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer" 
              onClick={() => {
                setPrompt(template.prompt);
                setActiveTab('ai');
              }}
            >
              <div
                className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                style={{ backgroundImage: `url('${template.url}')` }}
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
                <Plus className="text-white w-6 h-6 mb-1" />
                <span className="text-white text-xs font-medium">{template.style}</span>
              </div>
            </div>
          ))}
        </div>
      </aside>
    );
  }

  if (activeTab !== 'ai') {
    return (
      <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30 overflow-y-auto px-md py-lg flex items-center justify-center text-center">
        <div className="text-on-surface-variant p-6 bg-surface-container rounded-xl border border-white/5">
          <p className="font-label-md mb-2">Workspace Module</p>
          <p className="text-sm">Switch to the AI Images tab to generate new images, or Uploads to pick a file.</p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30 overflow-y-auto px-md py-lg">
      <h2 className="font-headline-lg text-[20px] text-primary-fixed mb-md flex items-center gap-2">
        <Sparkles fill="currentColor" className="w-6 h-6" />
        AI Image Studio
      </h2>
      <div className="space-y-md">
        <div className="group">
          <label className="font-label-md text-label-md text-on-surface-variant mb-2 block">Reference Image (Optional)</label>
          {referenceImage ? (
            <>
              <div className="relative w-full aspect-square bg-surface-container rounded-xl overflow-hidden mb-2 border border-outline-variant">
                <img src={referenceImage} alt="Reference" className="w-full h-full object-cover" />
                <button 
                  className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-black/70 transition-colors"
                  onClick={() => setReferenceImage(null)}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex gap-2 mb-4">
                <button 
                  className="flex-1 bg-surface-variant text-on-surface text-xs py-2 rounded-lg hover:bg-primary/20 transition-colors border border-white/5"
                  onClick={() => setPrompt("Remove the background of the main subject and replace it with a pure white background, keeping the subject perfectly intact and maintaining its original lighting.")}
                >
                  Remove BG
                </button>
                <button 
                  className="flex-1 bg-surface-variant text-on-surface text-xs py-2 rounded-lg hover:bg-primary/20 transition-colors border border-white/5"
                  onClick={() => setPrompt("Replace the background with a cinematic cyberpunk city street at night, keeping the main subject unchanged but blending the lighting to match the new environment.")}
                >
                  Change BG
                </button>
              </div>
            </>
          ) : (
            <div 
              className="w-full aspect-square bg-surface-container border border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-surface-variant/50 transition-colors mb-4 group"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-8 h-8 text-on-surface-variant mb-2 group-hover:text-primary-fixed transition-colors" />
              <p className="text-sm text-on-surface-variant group-hover:text-primary-fixed transition-colors">Upload an image</p>
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                accept="image/*"
                onChange={handleFileUpload}
              />
            </div>
          )}
        </div>
        <div className="group">
          <label className="font-label-md text-label-md text-on-surface-variant mb-2 block">Prompt</label>
          <textarea
            className="w-full bg-background border border-outline-variant rounded-xl p-md text-body-md focus:ring-1 focus:ring-primary-fixed focus:border-primary-fixed transition-all outline-none resize-none h-32"
            placeholder="Describe your creative vision..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </div>
        <button 
          className="w-full ai-shimmer text-on-primary-fixed font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(226,198,15,0.3)] transition-shadow cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
        >
          {isGenerating ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Zap fill="currentColor" className="w-5 h-5" />
          )}
          {isGenerating ? 'Generating...' : 'Generate Design'}
        </button>
        <div className="pt-lg">
          <div className="flex justify-between items-center mb-md">
            <h3 className="font-label-md text-on-surface">Style Templates</h3>
            <span className="text-secondary font-label-sm cursor-pointer hover:underline" onClick={() => setActiveTab('templates')}>View all 100 cases</span>
          </div>
          <div className="grid grid-cols-2 gap-sm">
            {templates.slice(0, 4).map((template, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer" onClick={() => setPrompt(template.prompt)}>
                <div
                  className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                  style={{ backgroundImage: `url('${template.url}')` }}
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
                  <Plus className="text-white w-6 h-6 mb-1" />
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
