/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TopNavBar } from './components/TopNavBar';
import { SideNavBar } from './components/SideNavBar';
import { LeftPanel } from './components/LeftPanel';
import { CanvasArea } from './components/CanvasArea';
import { InspectorPanel } from './components/InspectorPanel';
import { FooterBar } from './components/FooterBar';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopNavBar />
      <div className="flex flex-1 pt-16 overflow-hidden relative">
        <SideNavBar />
        <LeftPanel />
        <CanvasArea />
        <InspectorPanel />
        <FooterBar />
      </div>
      <SettingsModal />
    </div>
  );
}
