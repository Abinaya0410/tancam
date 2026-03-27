import React from 'react';
import { AppProvider } from './context/AppContext';
import AssistantPanel from './components/AssistantPanel';

function App() {
  return (
    <AppProvider>
      <div className="min-h-screen py-12 px-4 flex items-center justify-center">
        <AssistantPanel />
      </div>
    </AppProvider>
  );
}

export default App;
