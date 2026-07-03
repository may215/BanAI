import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../../tests/test-utils';
import { SideNavBar } from '../../components/SideNavBar';
import { useUIContext } from '../../UIContext';
import React from 'react';

describe('SideNavBar', () => {
  it('should render all navigation tabs', () => {
    render(<SideNavBar />);
    expect(screen.getByText('Templates')).toBeInTheDocument();
    expect(screen.getByText('Uploads')).toBeInTheDocument();
    expect(screen.getByText('AI Images')).toBeInTheDocument();
    expect(screen.getByText('Layouts')).toBeInTheDocument();
    expect(screen.getByText('Elements')).toBeInTheDocument();
    expect(screen.getByText('Text')).toBeInTheDocument();
  });

  it('should switch tabs on click', () => {
    function TestHarness() {
      const { activeTab } = useUIContext();
      return (
        <div>
          <span data-testid="active-tab">{activeTab}</span>
          <SideNavBar />
        </div>
      );
    }
    render(<TestHarness />);
    expect(screen.getByTestId('active-tab').textContent).toBe('ai');
    fireEvent.click(screen.getByText('Templates'));
    expect(screen.getByTestId('active-tab').textContent).toBe('templates');
  });

  it('should open settings on Settings click', () => {
    function TestHarness() {
      const { isSettingsOpen } = useUIContext();
      return (
        <div>
          <span data-testid="settings-open">{isSettingsOpen ? 'true' : 'false'}</span>
          <SideNavBar />
        </div>
      );
    }
    render(<TestHarness />);
    expect(screen.getByTestId('settings-open').textContent).toBe('false');
    // The Settings button is in the sidebar
    const settingsBtn = screen.getByRole('button', { name: /Settings/i });
    fireEvent.click(settingsBtn);
    expect(screen.getByTestId('settings-open').textContent).toBe('true');
  });
});
