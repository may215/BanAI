/**
 * Puter.js — Free, no-API-key image generation.
 * Users authenticate with their own Puter account (no signup friction).
 */
import { puter } from '@heyputer/puter.js';

export const PUTER_MODELS = [
  { id: 'openai/gpt-image-2', name: 'GPT Image 2', desc: 'OpenAI latest' },
  { id: 'google/gemini-3.1-flash-image-preview', name: 'Gemini 3.1 Flash', desc: 'Google fast' },
  { id: 'google/gemini-3-pro-image-preview', name: 'Gemini 3 Pro', desc: 'Google premium' },
  { id: 'black-forest-labs/flux-2-pro', name: 'FLUX.2 Pro', desc: 'Black Forest Labs' },
  { id: 'black-forest-labs/flux-2-dev', name: 'FLUX.2 Dev', desc: 'Open source' },
  { id: 'black-forest-labs/flux-schnell', name: 'FLUX Schnell', desc: 'Fastest' },
  { id: 'x-ai/grok-imagine-image', name: 'Grok Imagine', desc: 'xAI' },
  { id: 'stabilityai/stable-diffusion-3-medium', name: 'SD3 Medium', desc: 'Stability AI' },
  { id: 'qwen/qwen-image-2.0-pro', name: 'Qwen Image 2', desc: 'Alibaba' },
  { id: 'bytedance-seed/seedream-4.0', name: 'SeaDream 4.0', desc: 'ByteDance' },
  { id: 'google/imagen-4.0-fast', name: 'Imagen 4.0 Fast', desc: 'Google' },
  { id: 'wan-ai/wan2.6-image', name: 'WAN 2.6', desc: 'WAN AI' },
  { id: 'hidream-ai/hidream-i1-dev', name: 'HiDream I1', desc: 'HiDream AI' },
  { id: 'ideogram/ideogram-3.0', name: 'Ideogram 3.0', desc: 'Ideogram' },
  { id: 'leonardoai/phoenix-1.0', name: 'Phoenix 1.0', desc: 'Leonardo AI' },
];

export async function generateWithPuter(
  prompt: string,
  model = 'openai/gpt-image-2',
  referenceImage?: string | null,
): Promise<string> {
  // Puter's txt2img supports reference images via the `image` param
  const options: any = { model };

  if (referenceImage) {
    // Convert data URL to Blob for Puter
    const res = await fetch(referenceImage);
    const blob = await res.blob();
    options.image = blob;
    // When providing a reference image, use img2img mode
    // Puter accepts the image blob directly
  }

  const imgElement: any = await puter.ai.txt2img(prompt, options);

  // The result is an HTMLImageElement — get its src
  if (imgElement instanceof HTMLImageElement) {
    return imgElement.src;
  }

  // Fallback: it might be a blob URL or direct data URL string
  if (typeof imgElement === 'string') return imgElement;
  if (imgElement?.src) return imgElement.src;

  throw new Error('Failed to get image from Puter');
}
