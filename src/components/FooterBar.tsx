import { CheckCircle2, Loader2 } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useElementsContext } from '../ElementsContext';
import { useAIContext } from '../AIContext';
import { useUIContext } from '../UIContext';

export function FooterBar() {
  const { elements } = useElementsContext();
  const { canvasPrompt } = useAIContext();
  const { bgColor, zoom } = useUIContext();
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  useEffect(() => {
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      setSaveStatus('saved');
    }, 1000);
    return () => clearTimeout(timer);
  }, [elements, canvasPrompt, bgColor, zoom]);

  return (
    <footer className="fixed bottom-0 left-24 right-72 h-12 flex justify-between items-center px-md z-30 bg-surface-container-lowest/60 backdrop-blur-md border-t border-white/10">
      <div className="flex items-center gap-lg">
        <span className="text-secondary-fixed font-label-sm text-label-sm">© 2026 BanAI</span>
        <div className="flex gap-md">
          <span className="text-on-surface-variant/70 text-label-sm hover:text-secondary cursor-pointer transition-colors">Terms</span>
          <span className="text-on-surface-variant/70 text-label-sm hover:text-secondary cursor-pointer transition-colors">Privacy</span>
        </div>
      </div>
      <div className="flex items-center gap-sm">
        {saveStatus === 'saving' ? (
          <>
            <Loader2 className="text-primary-fixed w-4 h-4 animate-spin" />
            <span className="text-primary-fixed text-label-sm font-medium transition-colors">Saving...</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="text-on-surface-variant/70 w-4 h-4" />
            <span className="text-on-surface-variant/70 text-label-sm transition-colors">All changes saved</span>
          </>
        )}
        <div className="h-4 w-[1px] bg-white/10 mx-2"></div>
        <span className="text-on-surface-variant/70 text-label-sm hover:text-secondary cursor-pointer transition-colors">Feedback</span>
      </div>
    </footer>
  );
}
