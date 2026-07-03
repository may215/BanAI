import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../../tests/test-utils';
import { InspectorPanel } from '../../components/InspectorPanel';

describe('InspectorPanel', () => {
  it('should render canvas inspector by default', () => {
    render(<InspectorPanel />);
    // "Canvas" shows up as part of "Element: Canvas"
    expect(screen.getByText(/Element: Canvas/)).toBeInTheDocument();
    expect(screen.getByText('Layout Grid')).toBeInTheDocument();
    expect(screen.getByText('AI Texture')).toBeInTheDocument();
  });

  it('should display canvas size inputs', () => {
    render(<InspectorPanel />);
    const widthInput = screen.getByDisplayValue('595');
    const heightInput = screen.getByDisplayValue('842');
    expect(widthInput).toBeInTheDocument();
    expect(heightInput).toBeInTheDocument();
  });

  it('should allow changing background color', () => {
    render(<InspectorPanel />);
    const colorInput = document.querySelector('input[type="color"]')!;
    expect(colorInput).toBeInTheDocument();
    fireEvent.change(colorInput, { target: { value: '#ff0000' } });
    // Context updates are tested in context tests
  });

  it('should show AI credits section', () => {
    render(<InspectorPanel />);
    expect(screen.getByText(/AI Credits/)).toBeInTheDocument();
    expect(screen.getByText(/650 \/ 1000/)).toBeInTheDocument();
    expect(screen.getByText('Upgrade')).toBeInTheDocument();
  });
});
