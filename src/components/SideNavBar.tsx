import { LayoutDashboard, UploadCloud, Sparkles, Shapes, Type, Settings, Award, LayoutTemplate } from 'lucide-react';
import { useUIContext } from '../UIContext';
import { useAIContext } from '../AIContext';
import { useElementsContext } from '../ElementsContext';
import React, { useRef } from 'react';

export function SideNavBar() {
  const { setIsSettingsOpen, setActiveTab, activeTab } = useUIContext();
  const { setGeneratedImage } = useAIContext();
  const { setElements } = useElementsContext();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setGeneratedImage(reader.result as string);
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        setElements(prev => [{ 
          id, type: 'image', src: reader.result as string, x: 0, y: 0, 
          width: 400, height: 400, locked: false, visible: true, 
          name: 'Uploaded Image', zIndex: 0 
        }, ...prev]);
        setActiveTab('elements');
      };
      reader.readAsDataURL(file);
    }
  };

  const getTabClass = (tab: string) => {
    if (activeTab === tab) {
      return "flex flex-col items-center justify-center text-primary-fixed bg-surface-variant rounded-xl p-2 scale-105 cursor-pointer";
    }
    return "flex flex-col items-center justify-center text-on-surface-variant p-2 hover:text-primary-fixed transition-all hover:scale-105 active:scale-95 cursor-pointer";
  };

  return (
    <nav className="fixed left-0 top-16 bottom-0 w-24 flex flex-col items-center py-md z-40 bg-surface-container border-r border-white/10 shadow-md">
      <div className="flex flex-col gap-sm w-full px-2">
        <button className={getTabClass('templates')} onClick={() => setActiveTab('templates')}>
          <LayoutDashboard className="mb-1 w-6 h-6" />
          <span className="font-label-md text-[10px]">Templates</span>
        </button>
        
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileUpload} 
        />
        <button 
          className={getTabClass('uploads')} 
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud className="mb-1 w-6 h-6" />
          <span className="font-label-md text-[10px]">Uploads</span>
        </button>
        
        <button className={getTabClass('ai')} onClick={() => setActiveTab('ai')}>
          <Sparkles className="mb-1 w-6 h-6" fill={activeTab === 'ai' ? 'currentColor' : 'none'} />
          <span className="font-label-md text-[10px]">AI Images</span>
        </button>
        
        
        <button className={getTabClass('layouts')} onClick={() => setActiveTab('layouts')}>
          <LayoutTemplate className="mb-1 w-6 h-6" />
          <span className="font-label-md text-[10px]">Layouts</span>
        </button>
        
        <button className={getTabClass('elements')} onClick={() => setActiveTab('elements')}>
          <Shapes className="mb-1 w-6 h-6" />
          <span className="font-label-md text-[10px]">Elements</span>
        </button>
        
        <button className={getTabClass('text')} onClick={() => setActiveTab('text')}>
          <Type className="mb-1 w-6 h-6" />
          <span className="font-label-md text-[10px]">Text</span>
        </button>
      </div>
      <div className="mt-auto flex flex-col gap-sm w-full px-2">
        <button 
          className="flex flex-col items-center justify-center text-on-surface-variant p-2 hover:text-primary-fixed transition-all cursor-pointer"
          onClick={() => setIsSettingsOpen(true)}
        >
          <Settings className="mb-1 w-6 h-6" />
          <span className="font-label-md text-[10px]">Settings</span>
        </button>
        <div className="p-2">
          <div className="bg-gradient-to-tr from-primary-fixed to-secondary p-1 rounded-lg">
            <div className="bg-surface-container rounded-[6px] p-2 flex items-center justify-center text-primary-fixed">
              <Award className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
