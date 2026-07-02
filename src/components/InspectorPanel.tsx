import { Pipette, Grid3X3, Wand2, Zap } from 'lucide-react';
import { useAppContext } from '../context';

export function InspectorPanel() {
  const { canvasSize, setCanvasSize, bgColor, setBgColor, showGrid, setShowGrid, showTexture, setShowTexture } = useAppContext();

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
              {/* Toggle */}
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
              {/* Toggle */}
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
