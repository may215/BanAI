import fs from 'fs';

let content = fs.readFileSync('src/components/CanvasArea.tsx', 'utf8');

// Render elements in reverse order so index 0 (top of the list) renders on top
content = content.replace(
  "{elements.map((el, i) => {",
  "{[...elements].reverse().map((el, i) => {"
);

// We should remove zIndex inline style completely since we rely on DOM order
content = content.replace(
  "zIndex: el.zIndex !== undefined ? el.zIndex : 10 + i\n                }}",
  "zIndex: 10\n                }}"
);

fs.writeFileSync('src/components/CanvasArea.tsx', content);

// And update left panel to not mess with zIndex
let leftPanel = fs.readFileSync('src/components/LeftPanel.tsx', 'utf8');
leftPanel = leftPanel.replace(
  "newElements.forEach((el, idx) => el.zIndex = newElements.length - idx);",
  "// zIndex is handled by array order during render"
);
fs.writeFileSync('src/components/LeftPanel.tsx', leftPanel);
