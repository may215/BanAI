import { ReactNode } from 'react';
import { LayoutTemplate, Columns, LayoutGrid, Smartphone, BookOpen, Square, PanelsTopLeft, GalleryHorizontal, FileText } from 'lucide-react';
import { useUIContext } from '../../UIContext';
import layoutTemplates from '../../layoutTemplates.json';

const iconMap: Record<string, ReactNode> = {
  bento: <PanelsTopLeft className="w-6 h-6 text-primary-fixed" />,
  hero: <LayoutTemplate className="w-6 h-6 text-primary-fixed" />,
  split: <Columns className="w-6 h-6 text-primary-fixed" />,
  grid: <LayoutGrid className="w-6 h-6 text-primary-fixed" />,
  magazine: <FileText className="w-6 h-6 text-primary-fixed" />,
  mobile: <Smartphone className="w-6 h-6 text-primary-fixed" />,
  comic: <LayoutGrid className="w-6 h-6 text-primary-fixed" />,
  brochure: <BookOpen className="w-6 h-6 text-primary-fixed" />,
  polaroid: <Square className="w-6 h-6 text-primary-fixed" />,
  carousel: <GalleryHorizontal className="w-6 h-6 text-primary-fixed" />,
};

export function LayoutsPanel() {
  const { setActiveTab } = useUIContext();

  const handleSelect = (prompt: string) => {
    sessionStorage.setItem('banai_pending_prompt', prompt);
    setActiveTab('ai');
  };

  return (
    <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30 overflow-y-auto px-md py-lg flex flex-col">
      <h2 className="font-headline-lg text-[20px] text-primary-fixed mb-md flex items-center gap-2">
        <LayoutTemplate className="w-6 h-6" />
        Layout Presets
      </h2>
      <p className="text-on-surface-variant text-sm mb-4">Start your design with these AI-generated layout structures.</p>
      <div className="flex flex-col gap-3">
        {layoutTemplates.map((template: any, i: number) => (
          <div key={i} className="bg-surface-container hover:bg-surface-variant/50 border border-white/5 rounded-xl p-3 cursor-pointer transition-colors group flex items-start gap-3"
            onClick={() => handleSelect(template.prompt)}>
            <div className="bg-surface-variant rounded-lg p-2 group-hover:scale-110 transition-transform shrink-0">
              {iconMap[template.icon] || <LayoutTemplate className="w-6 h-6 text-primary-fixed" />}
            </div>
            <div className="flex flex-col">
              <span className="text-on-surface font-label-md">{template.name}</span>
              <span className="text-on-surface-variant text-xs line-clamp-2 mt-1">{template.prompt}</span>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
