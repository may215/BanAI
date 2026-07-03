import React, { useEffect, useRef } from 'react';
import { Copy, Trash2, Lock, Unlock, Eye, EyeOff, Layers, ArrowUpToLine, ArrowDownToLine } from 'lucide-react';
import type { CanvasElement } from '../ElementsContext';

interface ContextMenuProps {
  x: number;
  y: number;
  element: CanvasElement | null;
  elementIndex: number;
  totalElements: number;
  onClose: () => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  onToggleLock: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onSelect: (id: string | null) => void;
}

export function ContextMenu({
  x, y, element, elementIndex, totalElements, onClose,
  onDuplicate, onRemove, onToggleLock, onToggleVisibility,
  onMoveUp, onMoveDown, onSelect,
}: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  // Adjust position to stay within viewport
  const adjustedX = Math.min(x, window.innerWidth - 200);
  const adjustedY = Math.min(y, window.innerHeight - 320);

  if (!element) return null;

  return (
    <div
      ref={ref}
      className="fixed z-[200] bg-surface-container-high border border-white/10 rounded-xl shadow-2xl py-1 min-w-[180px] backdrop-blur-xl"
      style={{ left: adjustedX, top: adjustedY }}
    >
      <div className="px-3 py-2 text-xs text-on-surface-variant border-b border-white/5 font-medium uppercase tracking-wider">
        {element.type === 'image' ? 'Image' : 'Text'} — {element.name}
      </div>

      <MenuItem icon={<Copy className="w-4 h-4" />} label="Duplicate" onClick={() => { onDuplicate(element.id); onClose(); }} />
      <MenuItem icon={<Trash2 className="w-4 h-4" />} label="Delete" onClick={() => { onRemove(element.id); onClose(); }} />
      
      <div className="border-t border-white/5 my-1" />

      <MenuItem
        icon={element.locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
        label={element.locked ? 'Unlock' : 'Lock'}
        onClick={() => { onToggleLock(element.id); onClose(); }}
      />
      <MenuItem
        icon={element.visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        label={element.visible ? 'Hide' : 'Show'}
        onClick={() => { onToggleVisibility(element.id); onClose(); }}
      />

      <div className="border-t border-white/5 my-1" />

      <MenuItem
        icon={<ArrowUpToLine className="w-4 h-4" />}
        label="Bring Forward"
        disabled={elementIndex === 0}
        onClick={() => { onMoveUp(elementIndex); onClose(); }}
      />
      <MenuItem
        icon={<ArrowDownToLine className="w-4 h-4" />}
        label="Send Backward"
        disabled={elementIndex === totalElements - 1}
        onClick={() => { onMoveDown(elementIndex); onClose(); }}
      />
    </div>
  );
}

function MenuItem({ icon, label, disabled, onClick }: {
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      disabled={disabled}
      className={`w-full flex items-center gap-3 px-3 py-2 text-sm text-on-surface hover:bg-surface-variant transition-colors cursor-pointer ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      onClick={onClick}
    >
      <span className="text-on-surface-variant">{icon}</span>
      {label}
    </button>
  );
}

export function useContextMenu(elements: CanvasElement[]) {
  const [menuState, setMenuState] = React.useState<{
    x: number; y: number;
    elementId: string | null;
  } | null>(null);

  const handleContextMenu = (e: React.MouseEvent, elementId?: string) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuState({ x: e.clientX, y: e.clientY, elementId: elementId ?? null });
  };

  const closeMenu = () => setMenuState(null);

  const menuElement = menuState
    ? elements.find(el => el.id === menuState.elementId)
    : null;
  const menuIndex = menuElement ? elements.findIndex(el => el.id === menuState!.elementId) : -1;

  return {
    menuState,
    menuElement,
    menuIndex,
    handleContextMenu,
    closeMenu,
  };
}
