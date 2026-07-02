import fs from 'fs';

let content = fs.readFileSync('src/context.tsx', 'utf8');

const interfacesToAdd = `
export interface CanvasElement {
  id: string;
  type: 'image' | 'text';
  src?: string;
  text?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  locked: boolean;
  visible: boolean;
  name: string;
  zIndex?: number;
}
`;

content = content.replace(
  "interface AppContextType {",
  interfacesToAdd + "\ninterface AppContextType {"
);

const stateTypesToAdd = `
  elements: CanvasElement[];
  setElements: React.Dispatch<React.SetStateAction<CanvasElement[]>>;
  selectedElementId: string | null;
  setSelectedElementId: (id: string | null) => void;
`;

content = content.replace(
  "activeTab: string;\n  setActiveTab: (tab: string) => void;\n}",
  "activeTab: string;\n  setActiveTab: (tab: string) => void;\n" + stateTypesToAdd + "}"
);

const stateInitToAdd = `
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
`;

content = content.replace(
  "const [activeTab, setActiveTab] = useState<string>('ai');",
  "const [activeTab, setActiveTab] = useState<string>('ai');\n" + stateInitToAdd
);

const valueToAdd = `
        activeTab,
        setActiveTab,
        elements,
        setElements,
        selectedElementId,
        setSelectedElementId
`;

content = content.replace(
  "activeTab,\n        setActiveTab\n      }}",
  valueToAdd + "      }}"
);

fs.writeFileSync('src/context.tsx', content);
