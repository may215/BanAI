import React, { ReactElement, ReactNode } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { ElementsProvider } from '../ElementsContext';
import { UIProvider } from '../UIContext';
import { AIProvider } from '../AIContext';
import { ToastProvider, ToastContainer } from '../ToastContext';

function AllProviders({ children }: { children: ReactNode }) {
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

function customRender(ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
  return render(ui, { wrapper: AllProviders, ...options });
}

export * from '@testing-library/react';
export { customRender as render };
export { AllProviders };
