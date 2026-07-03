import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ContextMenu } from '../../components/ContextMenu';
import type { CanvasElement } from '../../ElementsContext';

describe('ContextMenu', () => {
  const element: CanvasElement = {
    id: 'el1',
    type: 'image',
    x: 0, y: 0, width: 100, height: 100,
    locked: false, visible: true,
    name: 'Test Element',
    src: 'data:image/png,test',
  };

  const props = {
    x: 100, y: 100,
    element,
    elementIndex: 0,
    totalElements: 3,
    onClose: vi.fn(),
    onDuplicate: vi.fn(),
    onRemove: vi.fn(),
    onToggleLock: vi.fn(),
    onToggleVisibility: vi.fn(),
    onMoveUp: vi.fn(),
    onMoveDown: vi.fn(),
    onSelect: vi.fn(),
  };

  it('should render with element name', () => {
    render(<ContextMenu {...props} />);
    // The name appears in the header: "Image — Test Element"
    expect(screen.getByText(/Test Element/)).toBeInTheDocument();
  });

  it('should call onDuplicate when clicked', () => {
    render(<ContextMenu {...props} />);
    fireEvent.click(screen.getByText('Duplicate'));
    expect(props.onDuplicate).toHaveBeenCalledWith('el1');
  });

  it('should call onRemove when clicked', () => {
    render(<ContextMenu {...props} />);
    fireEvent.click(screen.getByText('Delete'));
    expect(props.onRemove).toHaveBeenCalledWith('el1');
  });

  it('should call onToggleLock when clicked', () => {
    render(<ContextMenu {...props} />);
    fireEvent.click(screen.getByRole('button', { name: /Lock/i }));
    expect(props.onToggleLock).toHaveBeenCalledWith('el1');
  });

  it('should show Unlock when element is locked', () => {
    render(<ContextMenu {...props} element={{ ...element, locked: true }} />);
    expect(screen.getByRole('button', { name: /Unlock/i })).toBeInTheDocument();
  });

  it('should call onMoveUp when clicked', () => {
    render(<ContextMenu {...props} elementIndex={1} />);
    fireEvent.click(screen.getByRole('button', { name: /Bring Forward/i }));
    expect(props.onMoveUp).toHaveBeenCalledWith(1);
  });

  it('should disable Bring Forward if index is 0', () => {
    render(<ContextMenu {...props} />);
    const btn = screen.getByRole('button', { name: /Bring Forward/i });
    expect(btn).toBeDisabled();
  });

  it('should enable Bring Forward if index > 0', () => {
    render(<ContextMenu {...props} elementIndex={2} />);
    const btn = screen.getByRole('button', { name: /Bring Forward/i });
    expect(btn).not.toBeDisabled();
  });

  it('should close on Escape', () => {
    render(<ContextMenu {...props} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(props.onClose).toHaveBeenCalled();
  });

  it('should close on outside click', () => {
    render(<ContextMenu {...props} />);
    fireEvent.mouseDown(document.body);
    expect(props.onClose).toHaveBeenCalled();
  });
});
