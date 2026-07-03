/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense } from 'react';
import { TopNavBar } from './components/TopNavBar';
import { SideNavBar } from './components/SideNavBar';
import { CanvasArea } from './components/CanvasArea';
import { InspectorPanel } from './components/InspectorPanel';
import { FooterBar } from './components/FooterBar';
import { SettingsModal } from './components/SettingsModal';

// Lazy load the LeftPanel since it has multiple sub-panels
const LeftPanel = lazy(() => import('./components/LeftPanel').then(m => ({ default: m.LeftPanel })));

function PanelFallback() {
  return (
    <aside className="fixed left-24 top-16 bottom-0 w-80 bg-surface-container-low border-r border-white/5 z-30" />
  );
}

export default function App() {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopNavBar />
      <div className="flex flex-1 pt-16 overflow-hidden relative">
        <SideNavBar />
        <Suspense fallback={<PanelFallback />}>
          <LeftPanel />
        </Suspense>
        <CanvasArea />
        <InspectorPanel />
        <FooterBar />
      </div>
      <SettingsModal />
    </div>
  );
}
