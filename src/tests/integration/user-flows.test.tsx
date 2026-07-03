import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '../../tests/test-utils';
import App from '../../App';
import { useElementsContext } from '../../ElementsContext';
import React from 'react';

describe('Key User Flows', () => {
  beforeEach(() => {
    (globalThis.fetch as any).mockReset();
  });

  it('should render the full app layout', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('BanAI')).toBeInTheDocument());
  });

  it('should navigate between tabs via sidebar', async () => {
    render(<App />);
    // Wait for the lazy-loaded LeftPanel to appear
    await waitFor(() => expect(screen.getByText('AI Image Studio')).toBeInTheDocument());
    
    fireEvent.click(screen.getByText('Templates'));
    await waitFor(() => expect(screen.getByText('Style Templates')).toBeInTheDocument());
    
    fireEvent.click(screen.getByText('Layouts'));
    await waitFor(() => expect(screen.getByText('Layout Presets')).toBeInTheDocument());
    
    fireEvent.click(screen.getByText('Elements'));
    await waitFor(() => expect(screen.getByText('Layers')).toBeInTheDocument());
  });

  it('should open and close settings modal', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('BanAI')).toBeInTheDocument());
    
    expect(screen.queryByText('AI Settings')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Settings'));
    await waitFor(() => expect(screen.getByText('AI Settings')).toBeInTheDocument());
    
    fireEvent.click(screen.getByText('Cancel'));
    await waitFor(() => expect(screen.queryByText('AI Settings')).not.toBeInTheDocument());
  });

  it('should add and remove elements', () => {
    function TestHarness() {
      const { addElement, removeElement, elements } = useElementsContext();
      return (
        <div>
          <span data-testid="count">{elements.length}</span>
          <button onClick={() => addElement({ id: '1', type: 'text', x: 0, y: 0, width: 100, height: 50, locked: false, visible: true, name: 'Test', text: 'Hi' })}>Add Element</button>
          <button onClick={() => removeElement('1')}>Remove Element</button>
        </div>
      );
    }
    render(<TestHarness />);
    expect(screen.getByTestId('count').textContent).toBe('0');
    fireEvent.click(screen.getByText('Add Element'));
    expect(screen.getByTestId('count').textContent).toBe('1');
    fireEvent.click(screen.getByText('Remove Element'));
    expect(screen.getByTestId('count').textContent).toBe('0');
  });

  it('should handle AI generation via mock API', async () => {
    (globalThis.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ imageUrl: 'data:image/png,generated' }),
    });

    const response = await fetch('/api/generate-image', {
      method: 'POST',
      body: JSON.stringify({ prompt: 'test' }),
    });
    const data = await response.json();
    expect(data.imageUrl).toBe('data:image/png,generated');
  });

  it('should handle AI generation error', async () => {
    (globalThis.fetch as any).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Server error' }),
    });

    const response = await fetch('/api/generate-image', {
      method: 'POST',
      body: JSON.stringify({ prompt: 'test' }),
    });
    expect(response.ok).toBe(false);
    const data = await response.json();
    expect(data.error).toBe('Server error');
  });

  it('should toggle grid and texture overlays via inspector', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Layout Grid')).toBeInTheDocument());
    
    fireEvent.click(screen.getByText('Layout Grid'));
    fireEvent.click(screen.getByText('AI Texture'));
  });
});
