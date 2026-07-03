import { Pipette, Grid3X3, Wand2, Zap, Type, Image as ImageIcon, Move } from 'lucide-react';
import { useUIContext } from '../UIContext';
import { useElementsContext } from '../ElementsContext';

export function InspectorPanel() {
  const { canvasSize, setCanvasSize, bgColor, setBgColor, showGrid, setShowGrid, showTexture, setShowTexture } = useUIContext();
  const { elements, selectedElementId, updateElement } = useElementsContext();
  
  const selectedElement = elements.find(el => el.id === selectedElementId);

  if (selectedElement) {
    return (
      <aside className="fixed right-0 top-16 bottom-0 w-72 bg-surface-container-low/80 backdrop-blur-xl border-l border-white/10 shadow-2xl z-40 flex flex-col p-md overflow-y-auto">
        <div className="mb-lg">
          <h2 className="text-headline-lg-mobile font-headline-lg-mobile text-tertiary-fixed mb-1">Inspector</h2>
          <p className="text-label-sm font-label-sm text-on-surface-variant">
            Element: {selectedElement.type === 'image' ? 'Image' : 'Text'} — {selectedElement.name}
          </p>
        </div>
        
        {/* Position & Size */}
        <div className="mb-lg">
          <label className="font-label-md text-label-md text-on-surface-variant mb-3 flex items-center gap-2">
            <Move className="w-4 h-4" /> Position & Size
          </label>
          <div className="grid grid-cols-2 gap-sm mb-2">
            <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
              <span className="text-[10px] text-on-surface-variant block mb-1">X</span>
              <input type="number" value={Math.round(selectedElement.x)}
                onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) || 0 })}
                className="font-bold text-on-surface bg-transparent border-none outline-none w-full text-sm" />
            </div>
            <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
              <span className="text-[10px] text-on-surface-variant block mb-1">Y</span>
              <input type="number" value={Math.round(selectedElement.y)}
                onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) || 0 })}
                className="font-bold text-on-surface bg-transparent border-none outline-none w-full text-sm" />
            </div>
            <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
              <span className="text-[10px] text-on-surface-variant block mb-1">W</span>
              <input type="number" value={Math.round(selectedElement.width)}
                onChange={(e) => updateElement(selectedElement.id, { width: Math.max(20, Number(e.target.value) || 20) })}
                className="font-bold text-on-surface bg-transparent border-none outline-none w-full text-sm" />
            </div>
            <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
              <span className="text-[10px] text-on-surface-variant block mb-1">H</span>
              <input type="number" value={Math.round(selectedElement.height)}
                onChange={(e) => updateElement(selectedElement.id, { height: Math.max(20, Number(e.target.value) || 20) })}
                className="font-bold text-on-surface bg-transparent border-none outline-none w-full text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-sm">
            <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
              <span className="text-[10px] text-on-surface-variant block mb-1">Rotation</span>
              <input type="number" value={selectedElement.rotation || 0}
                onChange={(e) => updateElement(selectedElement.id, { rotation: Number(e.target.value) || 0 })}
                className="font-bold text-on-surface bg-transparent border-none outline-none w-full text-sm" />
            </div>
            <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
              <span className="text-[10px] text-on-surface-variant block mb-1">Opacity</span>
              <input type="number" min={0} max={1} step={0.05}
                value={selectedElement.opacity ?? 1}
                onChange={(e) => updateElement(selectedElement.id, { opacity: Math.max(0, Math.min(1, Number(e.target.value))) })}
                className="font-bold text-on-surface bg-transparent border-none outline-none w-full text-sm" />
            </div>
          </div>
        </div>

        {/* Type-specific controls */}
        {selectedElement.type === 'image' && (
          <div className="mb-lg">
            <label className="font-label-md text-label-md text-on-surface-variant mb-3 flex items-center gap-2">
              <ImageIcon className="w-4 h-4" /> Image Settings
            </label>
            <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
              <span className="text-[10px] text-on-surface-variant block mb-1">Object Fit</span>
              <select
                value={selectedElement.imageFit || 'cover'}
                onChange={(e) => updateElement(selectedElement.id, { imageFit: e.target.value as any })}
                className="w-full bg-transparent text-on-surface border-none outline-none text-sm font-bold"
              >
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
                <option value="fill">Fill</option>
              </select>
            </div>
          </div>
        )}

        {selectedElement.type === 'text' && (
          <div className="mb-lg">
            <label className="font-label-md text-label-md text-on-surface-variant mb-3 flex items-center gap-2">
              <Type className="w-4 h-4" /> Text Settings
            </label>
            <div className="space-y-2">
              <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
                <span className="text-[10px] text-on-surface-variant block mb-1">Font Size</span>
                <input type="number" min={8} max={200}
                  value={selectedElement.fontSize || 24}
                  onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) || 24 })}
                  className="font-bold text-on-surface bg-transparent border-none outline-none w-full text-sm" />
              </div>
              <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
                <span className="text-[10px] text-on-surface-variant block mb-1">Font Color</span>
                <div className="flex items-center gap-2">
                  <input type="color" value={selectedElement.fontColor || '#000000'}
                    onChange={(e) => updateElement(selectedElement.id, { fontColor: e.target.value })}
                    className="w-6 h-6 rounded border-none cursor-pointer shrink-0" style={{ padding: 0 }} />
                  <span className="font-bold text-on-surface text-sm uppercase flex-1">{selectedElement.fontColor || '#000000'}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-sm">
                <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
                  <span className="text-[10px] text-on-surface-variant block mb-1">Font Family</span>
                  <select value={selectedElement.fontFamily || 'Inter'}
                    onChange={(e) => updateElement(selectedElement.id, { fontFamily: e.target.value })}
                    className="w-full bg-transparent text-on-surface border-none outline-none text-sm font-bold">
                    <option value="Inter">Inter</option>
                    <option value="Montserrat">Montserrat</option>
                    <option value="Arial">Arial</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Courier New">Courier New</option>
                  </select>
                </div>
                <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
                  <span className="text-[10px] text-on-surface-variant block mb-1">Font Weight</span>
                  <select value={selectedElement.fontWeight || 'bold'}
                    onChange={(e) => updateElement(selectedElement.id, { fontWeight: e.target.value as any })}
                    className="w-full bg-transparent text-on-surface border-none outline-none text-sm font-bold">
                    <option value="normal">Normal</option>
                    <option value="bold">Bold</option>
                  </select>
                </div>
              </div>
              <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
                <span className="text-[10px] text-on-surface-variant block mb-1">Text Align</span>
                <select value={selectedElement.textAlign || 'center'}
                  onChange={(e) => updateElement(selectedElement.id, { textAlign: e.target.value as any })}
                  className="w-full bg-transparent text-on-surface border-none outline-none text-sm font-bold">
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Blend Mode */}
        <div className="mb-lg">
          <label className="font-label-md text-label-md text-on-surface-variant mb-3">Blend Mode</label>
          <div className="bg-surface-container p-sm rounded-xl border border-outline-variant">
            <select value={selectedElement.blendMode || 'normal'}
              onChange={(e) => updateElement(selectedElement.id, { blendMode: e.target.value })}
              className="w-full bg-transparent text-on-surface border-none outline-none text-sm font-bold">
              <option value="normal">Normal</option>
              <option value="multiply">Multiply</option>
              <option value="screen">Screen</option>
              <option value="overlay">Overlay</option>
              <option value="darken">Darken</option>
              <option value="lighten">Lighten</option>
              <option value="color-dodge">Color Dodge</option>
              <option value="color-burn">Color Burn</option>
              <option value="soft-light">Soft Light</option>
              <option value="hard-light">Hard Light</option>
            </select>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="fixed right-0 top-16 bottom-0 w-72 bg-surface-container-low/80 backdrop-blur-xl border-l border-white/10 shadow-2xl z-40 flex flex-col p-md">
      <div className="mb-lg">
        <h2 className="text-headline-lg-mobile font-headline-lg-mobile text-tertiary-fixed mb-1">Inspector</h2>
        <p className="text-label-sm font-label-sm text-on-surface-variant">Element: Canvas</p>
      </div>
      <div className="space-y-lg">
        {/* Dimension Settings */}
        <div>
          <label className="font-label-md text-label-md text-on-surface-variant mb-3 block">Canvas Size</label>
          <div className="grid grid-cols-2 gap-sm">
            <div className="bg-surface-container p-sm rounded-xl border border-outline-variant flex flex-col">
              <span className="text-[10px] text-on-surface-variant block mb-1">Width (px)</span>
              <input 
                type="number"
                value={canvasSize.width}
                onChange={(e) => setCanvasSize({ ...canvasSize, width: Number(e.target.value) || 100 })}
                className="font-bold text-on-surface bg-transparent border-none outline-none w-full"
              />
            </div>
            <div className="bg-surface-container p-sm rounded-xl border border-outline-variant flex flex-col">
              <span className="text-[10px] text-on-surface-variant block mb-1">Height (px)</span>
              <input 
                type="number"
                value={canvasSize.height}
                onChange={(e) => setCanvasSize({ ...canvasSize, height: Number(e.target.value) || 100 })}
                className="font-bold text-on-surface bg-transparent border-none outline-none w-full"
              />
            </div>
          </div>
        </div>
        {/* Color Settings */}
        <div>
          <label className="font-label-md text-label-md text-on-surface-variant mb-3 block">Background Color</label>
          <div className="flex items-center gap-md bg-surface-container p-3 rounded-xl border border-outline-variant relative">
            <input 
              type="color" 
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-8 h-8 rounded-lg bg-transparent border-none cursor-pointer outline-none"
              style={{ padding: 0 }}
            />
            <span className="text-body-md font-medium text-on-surface flex-1 uppercase">{bgColor}</span>
            <Pipette className="text-on-surface-variant w-5 h-5" />
          </div>
        </div>
        {/* Global Styles */}
        <div>
          <label className="font-label-md text-label-md text-on-surface-variant mb-3 block">Global Overlays</label>
          <div className="space-y-sm">
            <div 
              className="flex items-center justify-between p-3 rounded-xl bg-surface-container hover:bg-surface-bright transition-colors cursor-pointer group"
              onClick={() => setShowGrid(!showGrid)}
            >
              <div className="flex items-center gap-3">
                <Grid3X3 className="text-secondary w-5 h-5" />
                <span className="text-label-md text-on-surface">Layout Grid</span>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-colors ${showGrid ? 'bg-secondary/30' : 'bg-outline-variant group-hover:bg-outline'}`}>
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${showGrid ? 'right-1 bg-secondary' : 'left-1'}`}></div>
              </div>
            </div>
            <div 
              className="flex items-center justify-between p-3 rounded-xl bg-surface-container hover:bg-surface-bright transition-colors cursor-pointer group"
              onClick={() => setShowTexture(!showTexture)}
            >
              <div className="flex items-center gap-3">
                <Wand2 className="text-primary-fixed w-5 h-5" />
                <span className="text-label-md text-on-surface">AI Texture</span>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-colors ${showTexture ? 'bg-secondary/30' : 'bg-outline-variant group-hover:bg-outline'}`}>
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${showTexture ? 'right-1 bg-secondary' : 'left-1'}`}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Stats */}
      <div className="mt-auto pt-lg border-t border-white/5">
        <div className="flex items-center gap-3 text-on-surface-variant mb-2">
          <Zap className="text-primary-fixed-dim w-4 h-4" fill="currentColor" />
          <span className="text-label-sm uppercase tracking-wider font-bold">AI Credits</span>
        </div>
        <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
          <div className="h-full ai-shimmer w-[65%]"></div>
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-[10px] text-on-surface-variant">650 / 1000 left</span>
          <span className="text-[10px] text-primary-fixed font-bold cursor-pointer hover:underline">Upgrade</span>
        </div>
      </div>
    </aside>
  );
}
