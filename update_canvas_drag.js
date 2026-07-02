import fs from 'fs';

let content = fs.readFileSync('src/components/CanvasArea.tsx', 'utf8');

// Import elements state
content = content.replace(
  "const { generatedImage, isGenerating, canvasPrompt, setCanvasPrompt, setGeneratedImage, zoom, setZoom, bgColor, showGrid, showTexture, canvasSize, apiSettings } = useAppContext();",
  "const { generatedImage, isGenerating, canvasPrompt, setCanvasPrompt, setGeneratedImage, zoom, setZoom, bgColor, showGrid, showTexture, canvasSize, apiSettings, elements, setElements, selectedElementId, setSelectedElementId } = useAppContext();"
);

// Add dragging state & logic
const dragLogic = `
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
`;

content = content.replace(
  /const handleMouseMove = \(e: React\.MouseEvent\) => {[\s\S]*?const handleMouseUp = \(\) => {[\s\S]*?};/m,
  dragLogic
);

content = content.replace(
  "const handleMouseDown = (e: React.MouseEvent) => {",
  "const handleMouseDown = (e: React.MouseEvent) => {\n    setSelectedElementId(null);"
);

// Add elements & guides rendering
const renderElements = `
          {/* Elements */}
          {elements.map((el, i) => {
            if (!el.visible) return null;
            return (
              <div
                key={el.id}
                onMouseDown={(e) => handleElementMouseDown(e, el.id)}
                className={\`absolute \${selectedElementId === el.id ? 'ring-2 ring-primary-fixed ring-offset-1 ring-offset-white' : ''} \${!el.locked && !isSpacePressed ? 'cursor-move' : ''}\`}
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.width,
                  height: el.height,
                  zIndex: el.zIndex !== undefined ? el.zIndex : 10 + i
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
`;

content = content.replace(
  /{\/\* Texture Overlay \*\/}[\s\S]*?<\/div>\n          \)}/,
  "{/* Texture Overlay */}\n          {showTexture && (\n            <div className=\"absolute inset-0 pointer-events-none z-10 opacity-30 mix-blend-overlay\" style={{\n              backgroundImage: 'url(\"data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E\")'\n            }}></div>\n          )}\n\n" + renderElements
);

fs.writeFileSync('src/components/CanvasArea.tsx', content);
