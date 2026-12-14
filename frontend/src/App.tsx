import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, CustomThemeProvider } from './contexts';
import { ErrorBoundary } from './components/common';
import { AppRoutes } from './routes';

export const App: React.FC = () => {
  return (
    <CustomThemeProvider>
      <ErrorBoundary>
        <BrowserRouter>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </CustomThemeProvider>
  );
};

export default App;
