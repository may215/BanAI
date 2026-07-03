import { describe, it, expect, vi, beforeEach } from 'vitest';
import { compressImage } from '../../utils/compressImage';

describe('compressImage', () => {
  const mockDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  beforeEach(() => {
    // Mock Image
    globalThis.Image = class Image {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src = '';
      width = 0;
      height = 0;
      constructor() {
        setTimeout(() => {
          this.width = 800;
          this.height = 600;
          if (this.onload) this.onload();
        }, 0);
      }
    } as any;
  });

  it('should return data URL when image is small enough', async () => {
    const result = await compressImage(mockDataUrl, 2000, 2000);
    expect(result).toBe(mockDataUrl);
  });

  it('should compress larger images', async () => {
    const result = await compressImage(mockDataUrl, 100, 100);
    expect(result).toBeTruthy();
    expect(result).not.toBe(mockDataUrl);
  });

  it('should handle errors gracefully', async () => {
    globalThis.Image = class Image {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src = '';
      width = 0;
      height = 0;
      constructor() {
        setTimeout(() => {
          if (this.onerror) this.onerror();
        }, 0);
      }
    } as any;

    const result = await compressImage('invalid-url');
    expect(result).toBe('invalid-url');
  });
});
