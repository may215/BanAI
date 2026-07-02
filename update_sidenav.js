import fs from 'fs';
let content = fs.readFileSync('src/components/SideNavBar.tsx', 'utf8');

content = content.replace(
  "import { LayoutDashboard, UploadCloud, Sparkles, Shapes, Type, Settings, Award } from 'lucide-react';",
  "import { LayoutDashboard, UploadCloud, Sparkles, Shapes, Type, Settings, Award, LayoutTemplate } from 'lucide-react';"
);

const newTab = `
        <button className={getTabClass('layouts')} onClick={() => setActiveTab('layouts')}>
          <LayoutTemplate className="mb-1 w-6 h-6" />
          <span className="font-label-md text-[10px]">Layouts</span>
        </button>
        
        <button className={getTabClass('elements')}`;

content = content.replace(
  "<button className={getTabClass('elements')}",
  newTab
);

fs.writeFileSync('src/components/SideNavBar.tsx', content);
