import fs from 'fs';

let content = fs.readFileSync('src/components/LeftPanel.tsx', 'utf8');

// Fix useAppContext variables
content = content.replace(
  "const { setGeneratedImage, isGenerating, setIsGenerating, apiSettings, activeTab, setActiveTab, referenceImage, setReferenceImage } = useAppContext();",
  "const { setGeneratedImage, isGenerating, setIsGenerating, apiSettings, activeTab, setActiveTab, referenceImage, setReferenceImage, elements, setElements, selectedElementId, setSelectedElementId } = useAppContext();"
);

fs.writeFileSync('src/components/LeftPanel.tsx', content);

let contextContent = fs.readFileSync('src/context.tsx', 'utf8');
contextContent = contextContent.replace(
  "import { createContext, useContext, useState, ReactNode } from 'react';",
  "import React, { createContext, useContext, useState, ReactNode } from 'react';"
);
fs.writeFileSync('src/context.tsx', contextContent);
