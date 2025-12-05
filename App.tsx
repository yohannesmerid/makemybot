import React, { useState } from 'react';
import { Bot, Github, BookOpen } from 'lucide-react';
import Dashboard from './components/Dashboard';
import ChatWidget from './components/ChatWidget';
import { DocumentFile, WidgetConfig, ApiKeys } from './types';

const App: React.FC = () => {
  // Open Source: Start with empty state
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  
  const [widgetConfig, setWidgetConfig] = useState<WidgetConfig>({
    title: 'Make my Bot Assistant',
    primaryColor: '#2563eb',
    welcomeMessage: 'Hello! I am your AI assistant. How can I help you with the documentation?'
  });
  
  const [apiKeys, setApiKeys] = useState<ApiKeys>({
    google: '',
    openai: '',
    mistral: '',
    anthropic: ''
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-3">
              <div className="bg-slate-900 p-2 rounded-lg text-white">
                <Bot size={20} />
              </div>
              <div>
                 <span className="font-bold text-lg text-slate-900 tracking-tight block">Make my Bot</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <a 
                href="#" 
                className="text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <BookOpen size={16} />
                <span>Docs</span>
              </a>
              <a 
                href="https://github.com" 
                target="_blank"
                rel="noreferrer"
                className="text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <Github size={16} />
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <Dashboard 
        documents={documents}
        setDocuments={setDocuments}
        widgetConfig={widgetConfig}
        setWidgetConfig={setWidgetConfig}
        apiKeys={apiKeys}
        setApiKeys={setApiKeys}
        onTestWidget={() => {
          alert("Check the bottom right corner! The widget is live using your settings.");
        }}
      />

      <ChatWidget config={widgetConfig} documents={documents} apiKeys={apiKeys} />
    </div>
  );
};

export default App;