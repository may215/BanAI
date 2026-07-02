import fs from 'fs';

let content = fs.readFileSync('src/components/LeftPanel.tsx', 'utf8');

// We need to add Eye, EyeOff, Lock, Unlock, GripVertical, Trash to lucide-react imports
content = content.replace(
  "import { Sparkles, Zap, Plus, Loader2, Image as ImageIcon, Upload, X } from 'lucide-react';",
  "import { Sparkles, Zap, Plus, Loader2, Image as ImageIcon, Upload, X, Layers, Eye, EyeOff, Lock, Unlock, GripVertical, Trash2 } from 'lucide-react';"
);

// We need to grab `elements` and `setElements` from `useAppContext()`
content = content.replace(
  "const { setGeneratedImage, isGenerating, setIsGenerating, referenceImage, setReferenceImage, apiSettings, activeTab, setActiveTab } = useAppContext();",
  "const { setGeneratedImage, isGenerating, setIsGenerating, referenceImage, setReferenceImage, apiSettings, activeTab, setActiveTab, elements, setElements, selectedElementId, setSelectedElementId } = useAppContext();"
);

const elementsTabCode = `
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
    newElements.forEach((el, idx) => el.zIndex = newElements.length - idx);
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
                className={\`flex items-center gap-2 p-2 rounded-lg border \${selectedElementId === el.id ? 'bg-primary-fixed/10 border-primary-fixed' : 'bg-surface-container border-white/5'} transition-colors cursor-pointer\`}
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
                  {el.name || \`Layer \${elements.length - index}\`}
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
`;

content = content.replace(
  "if (activeTab === 'templates') {",
  elementsTabCode + "\n  if (activeTab === 'templates') {"
);

// We should also replace the generatedImage in handleGenerate logic if we are doing this.
// For now, let's just make it add an element so the layer panel isn't empty.
content = content.replace(
  "setGeneratedImage(data.imageUrl);",
  "setGeneratedImage(data.imageUrl);\n        setElements([{ id: Date.now().toString(), type: 'image', src: data.imageUrl, x: 0, y: 0, width: 595, height: 842, locked: false, visible: true, name: 'Generated Image', zIndex: 0 }, ...elements]);"
);

fs.writeFileSync('src/components/LeftPanel.tsx', content);
