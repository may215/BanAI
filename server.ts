import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));

  // Initialize Default Gemini AI
  const defaultAi = new GoogleGenAI({ 
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // Map aspect ratio string to image config
  function mapAspectRatio(ratio: string): string {
    switch (ratio) {
      case '4:3': return '4:3';
      case '16:9': return '16:9';
      case '9:16': return '9:16';
      case '3:4': return '3:4';
      default: return '1:1';
    }
  }

  // API Route for Image Generation
  app.post('/api/generate-image', async (req, res) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120000); // 2 min timeout

    try {
      const { prompt, referenceImage, provider = 'google', apiKey, endpointUrl, aspectRatio, negativePrompt } = req.body;
      if (!prompt) {
        clearTimeout(timeout);
        return res.status(400).json({ error: 'Prompt is required' });
      }

      const fullPrompt = negativePrompt
        ? `${prompt}\n\nAvoid: ${negativePrompt}`
        : prompt;

      if (provider === 'openai' || provider === 'local') {
        const baseUrl = provider === 'openai' ? 'https://api.openai.com/v1/images/generations' : endpointUrl;
        if (!baseUrl) {
          clearTimeout(timeout);
          return res.status(400).json({ error: 'Endpoint URL is required for local models' });
        }
        
        const headers: any = {
          'Content-Type': 'application/json'
        };
        if (apiKey) {
          headers['Authorization'] = `Bearer ${apiKey}`;
        }

        const response = await fetch(baseUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            prompt: fullPrompt,
            n: 1,
            size: "1024x1024",
            response_format: "b64_json"
          }),
          signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Model API error: ${response.status} ${errText}`);
        }

        const data = await response.json();
        const b64 = data.data?.[0]?.b64_json;
        if (b64) {
          return res.json({ imageUrl: `data:image/png;base64,${b64}`, provider });
        } else if (data.data?.[0]?.url) {
           return res.json({ imageUrl: data.data[0].url, provider });
        }
        throw new Error('Failed to parse image from response');
      } else {
        // Google Provider
        let ai = defaultAi;
        if (apiKey) {
           ai = new GoogleGenAI({ 
             apiKey: apiKey,
             httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
           });
        }

        let parts: any[] = [{ text: fullPrompt }];
        if (referenceImage) {
          const match = referenceImage.match(/^data:(image\/[a-zA-Z+]+);base64,(.*)$/);
          if (match) {
            parts.push({
              inlineData: {
                mimeType: match[1],
                data: match[2]
              }
            });
          }
        }

        const genAspectRatio = mapAspectRatio(aspectRatio || '1:1');

        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: { parts: parts },
          config: {
            imageConfig: {
              aspectRatio: genAspectRatio,
            },
          },
        });

        clearTimeout(timeout);

        let imageUrl = null;
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            const base64EncodeString = part.inlineData.data;
            imageUrl = `data:${part.inlineData.mimeType};base64,${base64EncodeString}`;
            break;
          }
        }

        if (imageUrl) {
          res.json({ imageUrl, provider: 'google', aspectRatio: genAspectRatio });
        } else {
          res.status(500).json({ error: 'Failed to generate image from response' });
        }
      }
    } catch (error: any) {
      clearTimeout(timeout);
      console.error('Image generation error:', error);
      if (error.name === 'AbortError') {
        res.status(504).json({ error: 'Request timed out. The AI provider took too long to respond.' });
      } else {
        res.status(500).json({ error: error.message || 'Error generating image' });
      }
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
