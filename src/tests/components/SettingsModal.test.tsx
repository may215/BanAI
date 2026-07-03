import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../../tests/test-utils';
import { SettingsModal } from '../../components/SettingsModal';
import { useUIContext } from '../../UIContext';
import React from 'react';

describe('SettingsModal', () => {
  it('should not render when closed', () => {
    render(<SettingsModal />);
    expect(screen.queryByText('AI Settings')).not.toBeInTheDocument();
  });

  it('should render when settings is open', () => {
    function TestHarness() {
      const { setIsSettingsOpen } = useUIContext();
      React.useEffect(() => { setIsSettingsOpen(true); }, []);
      return <SettingsModal />;
    }
    render(<TestHarness />);
    expect(screen.getByText('AI Settings')).toBeInTheDocument();
    expect(screen.getByText('google')).toBeInTheDocument();
    expect(screen.getByText('openai')).toBeInTheDocument();
    expect(screen.getByText('local')).toBeInTheDocument();
  });

  it('should close on Cancel click', () => {
    function TestHarness() {
      const { setIsSettingsOpen } = useUIContext();
      const { isSettingsOpen } = useUIContext();
      React.useEffect(() => { setIsSettingsOpen(true); }, [setIsSettingsOpen]);
      return <div><span data-testid="open">{isSettingsOpen ? 'open' : 'closed'}</span><SettingsModal /></div>;
    }
    render(<TestHarness />);
    expect(screen.getByTestId('open').textContent).toBe('open');
    fireEvent.click(screen.getByText('Cancel'));
    expect(screen.getByTestId('open').textContent).toBe('closed');
  });
});
