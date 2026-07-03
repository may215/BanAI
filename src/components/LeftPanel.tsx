import { useUIContext } from '../UIContext';
import { AIPanel } from './tabs/AIPanel';
import { TemplatesPanel } from './tabs/TemplatesPanel';
import { LayoutsPanel } from './tabs/LayoutsPanel';
import { ElementsPanel } from './tabs/ElementsPanel';

export function LeftPanel() {
  const { activeTab } = useUIContext();

  switch (activeTab) {
    case 'ai':
      return <AIPanel />;
    case 'templates':
      return <TemplatesPanel />;
    case 'layouts':
      return <LayoutsPanel />;
    case 'elements':
      return <ElementsPanel />;
    case 'uploads':
    case 'text':
    default:
      return (
        <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30 overflow-y-auto px-md py-lg flex items-center justify-center text-center">
          <div className="text-on-surface-variant p-6 bg-surface-container rounded-xl border border-white/5">
            <p className="font-label-md mb-2">Workspace Module</p>
            <p className="text-sm">Switch to the AI Images tab to generate new images, or Uploads to pick a file.</p>
          </div>
        </aside>
      );
  }
}
