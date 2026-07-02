import { Pen, HelpCircle, UserCircle } from 'lucide-react';
import { useAppContext } from '../context';

export function TopNavBar() {
  const { setIsSettingsOpen, setGeneratedImage, setCanvasPrompt, generatedImage } = useAppContext();

  const handleExport = () => {
    if (!generatedImage) {
      alert("No image generated to export.");
      return;
    }
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = 'banana-design.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleNewDesign = () => {
    if (window.confirm("Are you sure you want to clear the canvas?")) {
      setGeneratedImage(null);
      setCanvasPrompt('');
    }
  };

  return (
    <header className="bg-surface border-b border-white/10 shadow-sm flex justify-between items-center w-full px-margin-desktop h-16 z-50 fixed top-0">
      <div className="flex items-center gap-lg">
        <span className="text-headline-lg font-headline-lg font-extrabold text-primary-fixed">Banana AI</span>
        <div className="flex items-center gap-md">
          <span className="text-on-surface-variant font-label-md text-label-md px-2 py-1 rounded hover:bg-surface-variant/50 transition-colors cursor-pointer">File</span>
          <span className="text-on-surface-variant font-label-md text-label-md px-2 py-1 rounded hover:bg-surface-variant/50 transition-colors cursor-pointer">Resize</span>
          <span className="text-on-surface-variant font-label-md text-label-md px-2 py-1 rounded hover:bg-surface-variant/50 transition-colors cursor-pointer">Magic Switch</span>
        </div>
      </div>
      <div className="flex items-center gap-md">
        <div 
          className="flex items-center bg-surface-container-high px-4 py-2 rounded-lg gap-sm cursor-pointer hover:bg-surface-bright transition-colors"
          onClick={handleNewDesign}
        >
          <span className="text-label-md font-label-md text-on-surface">New Banana Design</span>
          <Pen className="text-secondary w-4 h-4" />
        </div>
        <button className="text-on-surface-variant font-medium hover:bg-surface-variant/50 px-4 py-2 rounded-lg transition-colors cursor-pointer">Share</button>
        <button 
          className="bg-primary-fixed text-on-primary-fixed font-bold px-6 py-2 rounded-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          onClick={handleExport}
        >
          Export
        </button>
        <div className="flex gap-xs ml-2">
          <HelpCircle className="text-on-surface-variant cursor-pointer p-1.5 w-8 h-8 hover:bg-surface-variant/50 rounded-full" />
          <UserCircle 
            className="text-on-surface-variant cursor-pointer p-1.5 w-8 h-8 hover:bg-surface-variant/50 rounded-full"
            onClick={() => setIsSettingsOpen(true)}
          />
        </div>
      </div>
    </header>
  );
}
