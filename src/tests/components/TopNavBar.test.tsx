import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../../tests/test-utils';
import { TopNavBar } from '../../components/TopNavBar';
import { useElementsContext } from '../../ElementsContext';
import React from 'react';

describe('TopNavBar', () => {
  it('should render brand name', () => {
    render(<TopNavBar />);
    expect(screen.getByText('BanAI')).toBeInTheDocument();
  });

  it('should render navigation items', () => {
    render(<TopNavBar />);
    expect(screen.getByText('File')).toBeInTheDocument();
    expect(screen.getByText('Resize')).toBeInTheDocument();
    expect(screen.getByText('Magic Switch')).toBeInTheDocument();
  });

  it('should render action buttons', () => {
    render(<TopNavBar />);
    expect(screen.getByText('New BanAI Design')).toBeInTheDocument();
    expect(screen.getByText('Share')).toBeInTheDocument();
    expect(screen.getByText('Export')).toBeInTheDocument();
  });

  it('should skip confirm when canvas is empty', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<TopNavBar />);
    fireEvent.click(screen.getByText('New BanAI Design'));
    expect(confirmSpy).not.toHaveBeenCalled();
    confirmSpy.mockRestore();
  });
});
