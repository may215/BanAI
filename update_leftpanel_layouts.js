import fs from 'fs';

let content = fs.readFileSync('src/components/LeftPanel.tsx', 'utf8');

// Add import
content = content.replace(
  "import casesData from '../cases.json';",
  "import casesData from '../cases.json';\nimport layoutTemplates from '../layoutTemplates.json';"
);

// Add LayoutTemplate to lucide-react imports if not there
if (!content.includes("LayoutTemplate")) {
  content = content.replace(
    "GripVertical, Trash2 } from 'lucide-react';",
    "GripVertical, Trash2, LayoutTemplate, Columns, LayoutGrid, Smartphone, BookOpen, Square, PanelsTopLeft, GalleryHorizontal, FileText } from 'lucide-react';"
  );
}

const layoutsTabCode = `
  const getLayoutIcon = (iconName: string) => {
    switch (iconName) {
      case 'bento': return <PanelsTopLeft className="w-6 h-6 text-primary-fixed" />;
      case 'hero': return <LayoutTemplate className="w-6 h-6 text-primary-fixed" />;
      case 'split': return <Columns className="w-6 h-6 text-primary-fixed" />;
      case 'grid': return <LayoutGrid className="w-6 h-6 text-primary-fixed" />;
      case 'magazine': return <FileText className="w-6 h-6 text-primary-fixed" />;
      case 'mobile': return <Smartphone className="w-6 h-6 text-primary-fixed" />;
      case 'comic': return <LayoutGrid className="w-6 h-6 text-primary-fixed" />;
      case 'brochure': return <BookOpen className="w-6 h-6 text-primary-fixed" />;
      case 'polaroid': return <Square className="w-6 h-6 text-primary-fixed" />;
      case 'carousel': return <GalleryHorizontal className="w-6 h-6 text-primary-fixed" />;
      default: return <LayoutTemplate className="w-6 h-6 text-primary-fixed" />;
    }
  };

  if (activeTab === 'layouts') {
    return (
      <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30 overflow-y-auto px-md py-lg flex flex-col">
        <h2 className="font-headline-lg text-[20px] text-primary-fixed mb-md flex items-center gap-2">
          <LayoutTemplate className="w-6 h-6" />
          Layout Presets
        </h2>
        <p className="text-on-surface-variant text-sm mb-4">Start your design with these AI-generated layout structures.</p>
        
        <div className="flex flex-col gap-3">
          {layoutTemplates.map((template, i) => (
            <div 
              key={i} 
              className="bg-surface-container hover:bg-surface-variant/50 border border-white/5 rounded-xl p-3 cursor-pointer transition-colors group flex items-start gap-3"
              onClick={() => {
                setPrompt(template.prompt);
                setActiveTab('ai');
              }}
            >
              <div className="bg-surface-variant rounded-lg p-2 group-hover:scale-110 transition-transform shrink-0">
                {getLayoutIcon(template.icon)}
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
`;

content = content.replace(
  "if (activeTab === 'templates') {",
  layoutsTabCode + "\n  if (activeTab === 'templates') {"
);

fs.writeFileSync('src/components/LeftPanel.tsx', content);
