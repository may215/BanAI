import fs from 'fs';

let content = fs.readFileSync('src/components/SideNavBar.tsx', 'utf8');

content = content.replace(
  "const { setIsSettingsOpen, activeTab, setActiveTab, setGeneratedImage } = useAppContext();",
  "const { setIsSettingsOpen, activeTab, setActiveTab, setGeneratedImage, elements, setElements } = useAppContext();"
);

content = content.replace(
  "setGeneratedImage(reader.result as string);\n        setActiveTab('ai'); // Switch back to see it on canvas with prompts",
  "setGeneratedImage(reader.result as string);\n        setElements([{ id: Date.now().toString(), type: 'image', src: reader.result as string, x: 0, y: 0, width: 400, height: 400, locked: false, visible: true, name: 'Uploaded Image', zIndex: 0 }, ...elements]);\n        setActiveTab('elements');"
);

fs.writeFileSync('src/components/SideNavBar.tsx', content);
