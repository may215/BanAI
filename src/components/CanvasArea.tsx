import { ImagePlus, Sparkles, ZoomOut, ZoomIn, Loader2, Hand } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context';

export function CanvasArea() {
  const { generatedImage, isGenerating, canvasPrompt, setCanvasPrompt, setGeneratedImage, zoom, setZoom, bgColor, showGrid, showTexture, canvasSize, apiSettings, elements, setElements, selectedElementId, setSelectedElementId } = useAppContext();

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const startPanRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        setIsSpacePressed(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    setSelectedElementId(null);
    if (e.button === 1 || isSpacePressed || (e.button === 0 && e.altKey)) {
      e.preventDefault();
      setIsPanning(true);
      startPanRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    }
  };

  
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, elX: 0, elY: 0 });
  const [guides, setGuides] = useState<{type: 'vertical'|'horizontal', position: number}[]>([]);

  const handleElementMouseDown = (e: React.MouseEvent, id: string) => {
    const el = elements.find(el => el.id === id);
    if (!el || el.locked || isSpacePressed) return;
    
    e.stopPropagation();
    setSelectedElementId(id);
    setDraggingId(id);
    
    // Calculate mouse position relative to canvas
    // We actually just need the delta, but handling zoom is tricky. 
    // e.clientX is screen pos. e.movementX would be easier but let's do start offset.
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      elX: el.x,
      elY: el.y
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({
        x: e.clientX - startPanRef.current.x,
        y: e.clientY - startPanRef.current.y
      });
    } else if (draggingId) {
      const zoomFactor = zoom / 100;
      const deltaX = (e.clientX - dragStartRef.current.mouseX) / zoomFactor;
      const deltaY = (e.clientY - dragStartRef.current.mouseY) / zoomFactor;
      
      let newX = dragStartRef.current.elX + deltaX;
      let newY = dragStartRef.current.elY + deltaY;
      
      // Smart Guides
      const el = elements.find(el => el.id === draggingId);
      if (!el) return;
      
      const newGuides: {type: 'vertical'|'horizontal', position: number}[] = [];
      const snapThreshold = 5 / zoomFactor;
      
      // Canvas center and edges
      const verticalSnapPoints = [0, canvasSize.width / 2, canvasSize.width];
      const horizontalSnapPoints = [0, canvasSize.height / 2, canvasSize.height];
      
      // Add other elements to snap points
      elements.forEach(otherEl => {
        if (otherEl.id !== draggingId && otherEl.visible) {
          verticalSnapPoints.push(otherEl.x, otherEl.x + otherEl.width / 2, otherEl.x + otherEl.width);
          horizontalSnapPoints.push(otherEl.y, otherEl.y + otherEl.height / 2, otherEl.y + otherEl.height);
        }
      });
      
      // Try to snap X
      const elCenterX = newX + el.width / 2;
      const elRight = newX + el.width;
      
      let snappedX = false;
      for (const p of verticalSnapPoints) {
        if (Math.abs(newX - p) < snapThreshold) { newX = p; newGuides.push({type: 'vertical', position: p}); snappedX = true; break; }
        if (Math.abs(elCenterX - p) < snapThreshold) { newX = p - el.width / 2; newGuides.push({type: 'vertical', position: p}); snappedX = true; break; }
        if (Math.abs(elRight - p) < snapThreshold) { newX = p - el.width; newGuides.push({type: 'vertical', position: p}); snappedX = true; break; }
      }
      
      // Try to snap Y
      const elCenterY = newY + el.height / 2;
      const elBottom = newY + el.height;
      
      let snappedY = false;
      for (const p of horizontalSnapPoints) {
        if (Math.abs(newY - p) < snapThreshold) { newY = p; newGuides.push({type: 'horizontal', position: p}); snappedY = true; break; }
        if (Math.abs(elCenterY - p) < snapThreshold) { newY = p - el.height / 2; newGuides.push({type: 'horizontal', position: p}); snappedY = true; break; }
        if (Math.abs(elBottom - p) < snapThreshold) { newY = p - el.height; newGuides.push({type: 'horizontal', position: p}); snappedY = true; break; }
      }
      
      setGuides(newGuides);
      setElements(prev => prev.map(item => item.id === draggingId ? { ...item, x: newX, y: newY } : item));
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggingId(null);
    setGuides([]);
  };


  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const zoomChange = e.deltaY > 0 ? -10 : 10;
      setZoom(Math.max(10, Math.min(300, zoom + zoomChange)));
    } else {
      setPan(prev => ({
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY
      }));
    }
  };

  const handleMagicApply = async () => {
    if (!canvasPrompt.trim()) return;
    
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: canvasPrompt,
          referenceImage: generatedImage,
          provider: apiSettings.provider,
          apiKey: apiSettings.apiKey,
          endpointUrl: apiSettings.endpointUrl
        }),
      });
      const data = await response.json();
      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        setCanvasPrompt('');
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <main 
      className={`flex-1 ml-[26rem] mr-72 bg-background relative overflow-hidden flex items-center justify-center ${isSpacePressed ? 'cursor-grab' : ''} ${isPanning ? 'cursor-grabbing' : ''}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      <div 
        className="transition-transform duration-75 ease-out flex items-center justify-center relative"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom / 100})` }}
      >
        {/* A4 Canvas */}
        <div 
          className="bg-white rounded-sm canvas-shadow relative flex flex-col items-center justify-center shrink-0 overflow-hidden transition-colors duration-200"
          style={{
            width: `${canvasSize.width}px`,
            height: `${canvasSize.height}px`,
            backgroundColor: bgColor,
          }}
        >
          {/* Grid Overlay */}
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none z-10" style={{
              backgroundImage: 'linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}></div>
          )}

          {/* Texture Overlay */}
          {showTexture && (
            <div className="absolute inset-0 pointer-events-none z-10 opacity-30 mix-blend-overlay" style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")'
            }}></div>
          )}


          {/* Elements */}
          {[...elements].reverse().map((el, i) => {
            if (!el.visible) return null;
            return (
              <div
                key={el.id}
                onMouseDown={(e) => handleElementMouseDown(e, el.id)}
                className={`absolute ${selectedElementId === el.id ? 'ring-2 ring-primary-fixed ring-offset-1 ring-offset-white' : ''} ${!el.locked && !isSpacePressed ? 'cursor-move' : ''}`}
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.width,
                  height: el.height,
                  zIndex: 10
                }}
              >
                {el.type === 'image' && el.src ? (
                  <img src={el.src} className="w-full h-full object-cover pointer-events-none" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center pointer-events-none text-black font-bold text-2xl">
                    {el.text || 'TEXT'}
                  </div>
                )}
              </div>
            );
          })}

          {/* Smart Guides */}
          {draggingId && guides.map((guide, i) => (
            <div
              key={i}
              className="absolute bg-primary-fixed z-50 pointer-events-none opacity-80"
              style={
                guide.type === 'vertical' 
                  ? { left: guide.position, top: 0, bottom: 0, width: 1 } 
                  : { top: guide.position, left: 0, right: 0, height: 1 }
              }
            />
          ))}


          {isGenerating ? (
            <div className="flex flex-col items-center justify-center text-surface-container-highest z-0">
              <Loader2 className="w-12 h-12 animate-spin mb-4" />
              <p className="font-body-lg uppercase tracking-widest font-bold">Generating...</p>
            </div>
          ) : generatedImage ? (
            <img 
              src={generatedImage} 
              alt="Generated Canvas" 
              className="w-full h-full object-cover z-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="text-center opacity-20 flex flex-col items-center z-0">
              <ImagePlus className="w-[80px] h-[80px] text-surface-container-highest mb-4" />
              <p className="font-body-lg text-surface-container-highest uppercase tracking-widest font-bold">Drag elements here</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Magic Prompt Floating Bar */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-3/4 max-w-2xl glass-panel bg-surface-container/90 border border-white/10 rounded-full px-6 py-3 flex items-center shadow-2xl z-20">
        <Sparkles className="text-primary-fixed mr-3 w-5 h-5 shrink-0" fill="currentColor" />
        <input
          className="bg-transparent border-none text-on-surface w-full focus:ring-0 font-body-md outline-none"
          placeholder="Magic Prompt: 'Add a neon banana halo to the subject'..."
          type="text"
          value={canvasPrompt}
          onChange={(e) => setCanvasPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleMagicApply();
          }}
        />
        <button 
          className="bg-primary-fixed-dim text-on-primary-fixed font-bold px-4 py-1.5 rounded-full text-label-sm hover:bg-primary-fixed transition-colors cursor-pointer shrink-0 disabled:opacity-50"
          onClick={handleMagicApply}
          disabled={!canvasPrompt.trim() || isGenerating}
        >
          {isGenerating ? 'Generating...' : 'Apply'}
        </button>
      </div>

      {/* Canvas Controls */}
      <div className="fixed bottom-16 right-[20rem] flex gap-2 bg-surface-container-high/90 backdrop-blur rounded-full p-2 border border-white/5 shadow-lg z-50">
        <button 
          className={`p-2 rounded-full transition-colors cursor-pointer ${isSpacePressed ? 'bg-primary-fixed text-on-primary-fixed' : 'hover:bg-surface-variant text-on-surface'}`}
          onClick={() => setIsSpacePressed(!isSpacePressed)}
          title="Pan tool (Space or Middle Click)"
        >
          <Hand className="w-5 h-5" />
        </button>
        <button 
          className="p-2 hover:bg-surface-variant rounded-full text-on-surface transition-colors cursor-pointer"
          onClick={() => setZoom(Math.max(10, zoom - 10))}
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <div 
          className="flex items-center px-2 text-label-md font-bold text-on-surface min-w-12 justify-center cursor-pointer hover:text-primary-fixed transition-colors"
          onClick={() => { setZoom(100); setPan({x:0, y:0}); }}
          title="Reset View"
        >
          {zoom}%
        </div>
        <button 
          className="p-2 hover:bg-surface-variant rounded-full text-on-surface transition-colors cursor-pointer"
          onClick={() => setZoom(Math.min(300, zoom + 10))}
        >
          <ZoomIn className="w-5 h-5" />
        </button>
      </div>
    </main>
  );
}
