import { Image as ImageIcon, Plus } from 'lucide-react';
import { useUIContext } from '../../UIContext';
import { useAIContext } from '../../AIContext';
import { useState } from 'react';
import casesData from '../../cases.json';

export function TemplatesPanel() {
  const { setActiveTab } = useUIContext();
  // We use a local prompt setter via the AI tab — but we actually need to wire it
  // through a side effect. Since LeftPanel handled this via setPrompt, 
  // we use a global approach: navigate to AI tab with the prompt in context.
  // For now, we use the same trick as before but properly.
  const setPrompt = (p: string) => {
    // Store the prompt in a way the AIPanel can pick up
    sessionStorage.setItem('banai_pending_prompt', p);
    setActiveTab('ai');
  };
  
  const templates = casesData;

  return (
    <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30 overflow-y-auto px-md py-lg">
      <h2 className="font-headline-lg text-[20px] text-primary-fixed mb-md flex items-center gap-2">
        <ImageIcon className="w-6 h-6" />
        Style Templates
      </h2>
      <div className="grid grid-cols-2 gap-sm">
        {templates.map((template: any, i: number) => (
          <div key={i} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer" 
            onClick={() => setPrompt(template.prompt)}>
            <div className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
              style={{ backgroundImage: `url('${template.url}')` }} />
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
