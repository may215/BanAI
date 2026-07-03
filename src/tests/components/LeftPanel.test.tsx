import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../../tests/test-utils';
import { LeftPanel } from '../../components/LeftPanel';
import { useUIContext } from '../../UIContext';
import React from 'react';

describe('LeftPanel', () => {
  it('should render AI panel by default', () => {
    render(<LeftPanel />);
    expect(screen.getByText('AI Image Studio')).toBeInTheDocument();
    expect(screen.getByText('Generate Design')).toBeInTheDocument();
  });

  it('should show templates panel when activeTab is templates', () => {
    function TestHarness() {
      const { setActiveTab } = useUIContext();
      React.useEffect(() => { setActiveTab('templates'); }, []);
      return <LeftPanel />;
    }
    render(<TestHarness />);
    expect(screen.getByText('Style Templates')).toBeInTheDocument();
  });

  it('should show layouts panel when activeTab is layouts', () => {
    function TestHarness() {
      const { setActiveTab } = useUIContext();
      React.useEffect(() => { setActiveTab('layouts'); }, []);
      return <LeftPanel />;
    }
    render(<TestHarness />);
    expect(screen.getByText('Layout Presets')).toBeInTheDocument();
  });

  it('should show elements panel when activeTab is elements', () => {
    function TestHarness() {
      const { setActiveTab } = useUIContext();
      React.useEffect(() => { setActiveTab('elements'); }, []);
      return <LeftPanel />;
    }
    render(<TestHarness />);
    expect(screen.getByText('Layers')).toBeInTheDocument();
  });

  it('should show placeholder for other tabs', () => {
    function TestHarness() {
      const { setActiveTab } = useUIContext();
      React.useEffect(() => { setActiveTab('text'); }, []);
      return <LeftPanel />;
    }
    render(<TestHarness />);
    expect(screen.getByText('Workspace Module')).toBeInTheDocument();
  });
});
