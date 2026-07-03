import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CanvasElementView } from '../../components/CanvasElementView';
import type { CanvasElement } from '../../ElementsContext';

const baseElement: CanvasElement = {
  id: 'el1',
  type: 'image',
  x: 100,
  y: 100,
  width: 200,
  height: 150,
  locked: false,
  visible: true,
  name: 'Test Image',
  src: 'data:image/png,test',
};

describe('CanvasElementView', () => {
  const onMouseDown = vi.fn();
  const onResizeStart = vi.fn();
  const onDuplicate = vi.fn();
  const onRemove = vi.fn();
  const onTextEdit = vi.fn();
  const onTextDoubleClick = vi.fn();
  const setEditingTextId = vi.fn();

  const renderElement = (overrides: Partial<typeof baseElement> = {}, selected = false) =>
    render(
      <CanvasElementView
        element={{ ...baseElement, ...overrides }}
        isSelected={selected}
        isLocked={!!overrides.locked}
        onMouseDown={onMouseDown}
        onResizeStart={onResizeStart}
        onDuplicate={onDuplicate}
        onRemove={onRemove}
        onTextEdit={onTextEdit}
        onTextDoubleClick={onTextDoubleClick}
        editingTextId={null}
        setEditingTextId={setEditingTextId}
      />
    );

  it('should render an image element', () => {
    renderElement();
    const img = screen.getByRole('img');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', 'data:image/png,test');
  });

  it('should render a text element', () => {
    renderElement({ type: 'text', text: 'Hello World' });
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });

  it('should render placeholder text when no text provided', () => {
    renderElement({ type: 'text' });
    expect(screen.getByText('Double-click to edit')).toBeInTheDocument();
  });

  it('should not render when hidden', () => {
    const { container } = renderElement({ visible: false });
    // The outermost div from CanvasElementView returns null when hidden,
    // so the rendering document body should not contain any img
    expect(container.querySelector('img')).toBeNull();
  });

  it('should show resize handles when selected and unlocked', () => {
    const { container } = renderElement({}, true);
    // Resize handles have cursor-nw-resize etc. as inline styles
    const handles = container.querySelectorAll('[style*="cursor"]');
    expect(handles.length).toBeGreaterThanOrEqual(4);
  });

  it('should not show resize handles when locked', () => {
    const { container } = renderElement({ locked: true }, true);
    const handles = container.querySelectorAll('[style*="cursor"]');
    // Only the main element has cursor-move, no resize handles
    expect(handles.length).toBeLessThan(3);
  });

  it('should not show resize handles when not selected', () => {
    const { container } = renderElement({}, false);
    // No cursor styles at all (main div also doesn't have cursor-move because locked=false but !isSelected)
    expect(container.querySelectorAll('[style*="cursor"]')).toHaveLength(0);
  });

  it('should fire mousedown on element', () => {
    renderElement();
    const img = screen.getByRole('img');
    fireEvent.mouseDown(img.parentElement!);
    expect(onMouseDown).toHaveBeenCalled();
  });

  it('should show duplicate/delete buttons when selected', () => {
    renderElement({}, true);
    // The action buttons should be in the DOM
    const buttons = document.querySelectorAll('svg');
    expect(buttons.length).toBeGreaterThan(0);
  });

  it('should apply custom styles', () => {
    renderElement({ opacity: 0.5, rotation: 45, blendMode: 'multiply' });
    const container = screen.getByRole('img').parentElement!;
    expect(container.style.opacity).toBe('0.5');
    expect(container.style.rotate).toBe('45deg');
  });
});
