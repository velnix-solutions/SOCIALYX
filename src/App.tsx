/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppStateProvider } from './context/AppStateContext';
import { AppRouter } from './router/AppRouter';

export default function App() {
  return (
    <ErrorBoundary>
      <AppStateProvider>
        <AppRouter />
      </AppStateProvider>
    </ErrorBoundary>
  );
}
