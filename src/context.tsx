// Combined provider and re-exports from split contexts
export { ElementsProvider, useElementsContext } from './ElementsContext';
export type { CanvasElement } from './ElementsContext';

export { UIProvider, useUIContext } from './UIContext';

export { AIProvider, useAIContext } from './AIContext';
export type { Provider, ApiSettings } from './AIContext';

export { ToastProvider, ToastContainer, useToast } from './ToastContext';
export type { Toast, ToastType } from './ToastContext';

import { ReactNode } from 'react';
import { ElementsProvider } from './ElementsContext';
import { UIProvider } from './UIContext';
import { AIProvider } from './AIContext';
import { ToastProvider, ToastContainer } from './ToastContext';

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <ElementsProvider>
      <UIProvider>
        <AIProvider>
          <ToastProvider>
            {children}
            <ToastContainer />
          </ToastProvider>
        </AIProvider>
      </UIProvider>
    </ElementsProvider>
  );
}
