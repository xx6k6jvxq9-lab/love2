/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StrictMode } from 'react';
import { AppProvider } from './contexts/AppContext';
import { PhoneContainer } from './components/PhoneContainer';

export default function App() {
  return (
    <AppProvider>
      <PhoneContainer />
    </AppProvider>
  );
}
