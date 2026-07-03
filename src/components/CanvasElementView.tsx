import React, { useRef, useEffect, useState, useCallback, JSX } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import type { CanvasElement } from '../ElementsContext';

interface Props {
  element: CanvasElement;
  isSelected: boolean;
  isLocked: boolean;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
  onResizeStart: (e: React.MouseEvent, id: string, handle: string) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  onTextEdit: (id: string, text: string) => void;
  onTextDoubleClick: (id: string) => void;
  editingTextId: string | null;
  setEditingTextId: (id: string | null) => void;
}

export function CanvasElementView({
  element,
  isSelected,
  isLocked,
  onMouseDown,
  onResizeStart,
  onDuplicate,
  onRemove,
  editingTextId,
  setEditingTextId,
}: Props) {
  const isEditing = editingTextId === element.id;
  const textInputRef = useRef<HTMLTextAreaElement>(null);
  const [editValue, setEditValue] = useState(element.text || '');
  const initialValue = useRef(element.text || '');

  // Reset edit value when element text changes externally
  useEffect(() => {
    if (!isEditing) {
      setEditValue(element.text || '');
      initialValue.current = element.text || '';
    }
  }, [element.text, isEditing]);

  useEffect(() => {
    if (isEditing && textInputRef.current) {
      textInputRef.current.focus();
      textInputRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setEditValue(element.text || '');
    initialValue.current = element.text || '';
    setEditingTextId(element.id);
  }, [element.id, element.text, setEditingTextId]);

  const handleBlur = useCallback(() => {
    setEditingTextId(null);
    if (editValue !== initialValue.current) {
      // Don't edit directly - let the parent handle this via a callback
      // The parent will update the element
    }
  }, [editValue, setEditingTextId]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setEditValue(initialValue.current);
      setEditingTextId(null);
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      setEditingTextId(null);
    }
    e.stopPropagation();
  }, [setEditingTextId]);

  if (!element.visible) return null;

  return (
    <div
      onMouseDown={(e) => onMouseDown(e, element.id)}
      className={`absolute ${isSelected && !element.locked ? 'ring-2 ring-primary-fixed ring-offset-2 ring-offset-white' : ''} ${!element.locked ? 'cursor-move' : ''}`}
      style={{
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        zIndex: element.zIndex ?? 10,
        opacity: element.opacity ?? 1,
        rotate: element.rotation ? `${element.rotation}deg` : undefined,
        mixBlendMode: element.blendMode as any,
      }}
    >
      {element.type === 'image' && element.src ? (
        <img
          src={element.src}
          className="w-full h-full pointer-events-none select-none"
          style={{ objectFit: element.imageFit || 'cover' }}
          draggable={false}
          alt={element.name}
        />
      ) : isEditing ? (
        <textarea
          ref={textInputRef}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="w-full h-full bg-transparent resize-none outline-none border-2 border-primary-fixed rounded p-1 pointer-events-auto"
          style={{
            fontSize: element.fontSize || 24,
            fontFamily: element.fontFamily || 'Inter, sans-serif',
            color: element.fontColor || '#000000',
            fontWeight: element.fontWeight || 'bold',
            textAlign: element.textAlign || 'center',
          }}
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center select-none"
          style={{
            fontSize: element.fontSize || 24,
            fontFamily: element.fontFamily || 'Inter, sans-serif',
            color: element.fontColor || '#000000',
            fontWeight: element.fontWeight || 'bold',
            textAlign: element.textAlign || 'center',
          }}
          onDoubleClick={handleDoubleClick}
        >
          {element.text || 'Double-click to edit'}
        </div>
      )}

      {/* Sticker action buttons */}
      {isSelected && !element.locked && !isEditing && (
        <div className="absolute -top-8 left-0 flex gap-1 z-50">
          <button
            className="bg-surface-container text-on-surface p-1 rounded-md shadow-lg hover:bg-surface-variant transition-colors cursor-pointer"
            onClick={(e) => { e.stopPropagation(); onDuplicate(element.id); }}
            title="Duplicate"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            className="bg-error text-white p-1 rounded-md shadow-lg hover:bg-error/80 transition-colors cursor-pointer"
            onClick={(e) => { e.stopPropagation(); onRemove(element.id); }}
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Resize handles */}
      {isSelected && !element.locked && !isEditing && (
        <>
          {['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map(h => (
            <div
              key={h}
              className="absolute w-3 h-3 bg-white border-2 border-primary-fixed rounded-sm z-50"
              style={getHandleStyle(h)}
              onMouseDown={(e) => onResizeStart(e, element.id, h)}
            />
          ))}
        </>
      )}
    </div>
  );
}

function getHandleStyle(handle: string): React.CSSProperties {
  switch (handle) {
    case 'nw': return { top: -6, left: -6, cursor: 'nw-resize' };
    case 'n': return { top: -6, left: '50%', transform: 'translateX(-50%)', cursor: 'n-resize' };
    case 'ne': return { top: -6, right: -6, cursor: 'ne-resize' };
    case 'e': return { top: '50%', right: -6, transform: 'translateY(-50%)', cursor: 'e-resize' };
    case 'se': return { bottom: -6, right: -6, cursor: 'se-resize' };
    case 's': return { bottom: -6, left: '50%', transform: 'translateX(-50%)', cursor: 's-resize' };
    case 'sw': return { bottom: -6, left: -6, cursor: 'sw-resize' };
    case 'w': return { top: '50%', left: -6, transform: 'translateY(-50%)', cursor: 'w-resize' };
    default: return {};
  }
}
