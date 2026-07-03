import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '../../tests/test-utils';
import { FooterBar } from '../../components/FooterBar';

describe('FooterBar', () => {
  vi.useFakeTimers();

  it('should render copyright and terms', () => {
    render(<FooterBar />);
    expect(screen.getByText(/2026 BanAI/)).toBeInTheDocument();
    expect(screen.getByText('Terms')).toBeInTheDocument();
    expect(screen.getByText('Privacy')).toBeInTheDocument();
  });

  it('should show saving then saved status', () => {
    render(<FooterBar />);
    expect(screen.getByText('Saving...')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('All changes saved')).toBeInTheDocument();
  });

  it('should show feedback link', () => {
    render(<FooterBar />);
    expect(screen.getByText('Feedback')).toBeInTheDocument();
  });
});
