/**
 * 应用根组件
 */

import { MotionConfig } from 'framer-motion';
import { AppRouter } from './router';
import { ToastProvider } from './components/common';
import { ThemeProvider, AppSettingsProvider, BoardDataProvider } from './contexts';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AppSettingsProvider>
          <BoardDataProvider>
            <ToastProvider>
              <AppRouter />
            </ToastProvider>
          </BoardDataProvider>
        </AppSettingsProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
