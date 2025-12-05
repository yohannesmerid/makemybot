import React, { useState } from 'react';
import { FileText, Code, Settings, ExternalLink, Rocket, Server, CheckCircle2, Trash2, Copy, Key, Terminal, ShieldAlert, HardDrive } from 'lucide-react';
import UploadArea from './UploadArea';
import { DocumentFile, WidgetConfig, ApiKeys } from '../types';

interface DashboardProps {
  documents: DocumentFile[];
  setDocuments: React.Dispatch<React.SetStateAction<DocumentFile[]>>;
  widgetConfig: WidgetConfig;
  setWidgetConfig: React.Dispatch<React.SetStateAction<WidgetConfig>>;
  apiKeys: ApiKeys;
  setApiKeys: React.Dispatch<React.SetStateAction<ApiKeys>>;
  onTestWidget: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  documents, 
  setDocuments, 
  widgetConfig, 
  setWidgetConfig,
  apiKeys,
  setApiKeys,
  onTestWidget
}) => {
  const [activeTab, setActiveTab] = useState<'documents' | 'config' | 'keys' | 'deploy'>('documents');

  const handleDelete = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const handleUpload = (file: DocumentFile) => {
    setDocuments(prev => [...prev, file]);
  };

  // Widget Embed Code
  const embedCode = `
<!-- Self-Hosted Bot Widget -->
<script>
  window.botConfig = {
    // REPLACE with your self-hosted backend URL
    apiUrl: "https://api.yourdomain.com", 
    botName: "${widgetConfig.title}",
    primaryColor: "${widgetConfig.primaryColor}"
  };
</script>
<script src="https://cdn.makemybot.com/widget.v1.js" async></script>
  `.trim();

  // Python Backend Code - COMPLETE BOILERPLATE
  const pythonBackendCode = `
import os
from typing import List
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types

# 1. INSTALL DEPENDENCIES
# pip install fastapi uvicorn google-genai python-multipart

# 2. CONFIGURATION
app = FastAPI(title="Self-Hosted AI API")

# SECURITY: Configure specific origins in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. GEMINI CLIENT
# export GEMINI_API_KEY="your_key_here"
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

# 4. IN-MEMORY VECTOR STORE (Simple Demo)
# For production self-hosting, replace with a persistent DB like ChromaDB or PGVector
class SimpleVectorDB:
    def __init__(self):
        self.documents = [] # Stores {text, embedding}

    def add_document(self, text: str):
        # Generate embedding
        response = client.models.embed_content(
            model="text-embedding-004",
            contents=text
        )
        embedding = response.embeddings[0].values
        self.documents.append({"text": text, "embedding": embedding})

    def search(self, query: str, top_k=3):
        if not self.documents:
            return []
        
        # Embed query
        response = client.models.embed_content(
            model="text-embedding-004",
            contents=query
        )
        query_emb = response.embeddings[0].values

        # Cosine Similarity
        import numpy as np
        scores = []
        for doc in self.documents:
            dot_product = np.dot(query_emb, doc["embedding"])
            scores.append((dot_product, doc["text"]))
        
        scores.sort(key=lambda x: x[0], reverse=True)
        return [text for score, text in scores[:top_k]]

db = SimpleVectorDB()

# 5. DATA MODELS
class ChatRequest(BaseModel):
    message: str

# 6. ENDPOINTS
@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    content = (await file.read()).decode("utf-8")
    # Simple chunking (split by paragraph)
    chunks = content.split("\\n\\n")
    for chunk in chunks:
        if chunk.strip():
            db.add_document(chunk)
    return {"status": "success", "chunks": len(chunks)}

@app.post("/chat")
async def chat(request: ChatRequest):
    # Retrieve context
    context_chunks = db.search(request.message)
    context_text = "\\n\\n".join(context_chunks)
    
    prompt = f"Context:\\n{context_text}\\n\\nUser: {request.message}"
    
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    return {"response": response.text}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
  `.trim();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header */}
      <div className="mb-10 flex justify-between items-end">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Bot Configuration</h1>
           <p className="text-slate-500 mt-1">Design your bot locally, then export for self-hosting.</p>
        </div>
        <button 
          onClick={onTestWidget}
          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-all text-sm font-medium"
        >
          <ExternalLink size={16} />
          Test Widget
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('documents')}
            className={`px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'documents' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <FileText size={18} /> Documents
          </button>
          <button 
             onClick={() => setActiveTab('config')}
             className={`px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'config' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <Settings size={18} /> Branding
          </button>
           <button 
             onClick={() => setActiveTab('keys')}
             className={`px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'keys' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <Key size={18} /> API Keys
          </button>
          <button 
             onClick={() => setActiveTab('deploy')}
             className={`px-6 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'deploy' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <HardDrive size={18} /> Self-Hosting
          </button>
        </div>

        {/* Content Area */}
        <div className="p-8 min-h-[400px] bg-slate-50/50">
          
          {/* DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <UploadArea onUpload={handleUpload} />
              
              <div className="mt-6">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
                  Indexed Files ({documents.length})
                </h3>
                {documents.length === 0 ? (
                  <p className="text-slate-400 text-sm italic">No documents uploaded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {documents.map(doc => (
                      <div key={doc.id} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-blue-50 text-blue-600 rounded">
                            <FileText size={20} />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 text-sm">{doc.name}</p>
                            <p className="text-xs text-slate-500">{(doc.size / 1024).toFixed(1)} KB • {doc.uploadDate}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                           <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-1 rounded-full">
                              <CheckCircle2 size={12} /> Ready
                           </span>
                           <button onClick={() => handleDelete(doc.id)} className="text-slate-400 hover:text-red-500 p-1">
                              <Trash2 size={16} />
                           </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CONFIGURATION */}
          {activeTab === 'config' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Bot Name</label>
                    <input 
                        type="text" 
                        value={widgetConfig.title}
                        onChange={(e) => setWidgetConfig({...widgetConfig, title: e.target.value})}
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Welcome Message</label>
                    <textarea 
                        value={widgetConfig.welcomeMessage}
                        onChange={(e) => setWidgetConfig({...widgetConfig, welcomeMessage: e.target.value})}
                        rows={3}
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none text-sm resize-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Accent Color</label>
                    <div className="flex gap-3">
                        {['#2563eb', '#dc2626', '#16a34a', '#000000', '#9333ea'].map(color => (
                            <button
                                key={color}
                                onClick={() => setWidgetConfig({...widgetConfig, primaryColor: color})}
                                className={`w-8 h-8 rounded-full border-2 ${widgetConfig.primaryColor === color ? 'border-slate-800 scale-110' : 'border-transparent'}`}
                                style={{ backgroundColor: color }}
                            />
                        ))}
                    </div>
                </div>
              </div>
            </div>
          )}

          {/* API KEYS */}
           {activeTab === 'keys' && (
            <div className="max-w-2xl">
               <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 flex gap-3 items-start">
                  <ShieldAlert className="text-amber-600 shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-semibold text-amber-900 text-sm">Testing keys (Browser Only)</h4>
                    <p className="text-sm text-amber-800 mt-1">
                        Keys entered here are for testing the builder. When you self-host, you will provide these keys to your server environment, ensuring 100% privacy.
                    </p>
                  </div>
               </div>
               
               <div className="space-y-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Google Gemini API Key</label>
                      <input 
                        type="password" 
                        value={apiKeys.google}
                        onChange={(e) => setApiKeys({...apiKeys, google: e.target.value})}
                        placeholder="AIza..."
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">OpenAI API Key</label>
                      <input 
                        type="password" 
                        value={apiKeys.openai}
                        onChange={(e) => setApiKeys({...apiKeys, openai: e.target.value})}
                        placeholder="sk-..."
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                      />
                  </div>
                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Mistral AI API Key</label>
                      <input 
                        type="password" 
                        value={apiKeys.mistral}
                        onChange={(e) => setApiKeys({...apiKeys, mistral: e.target.value})}
                        placeholder="key_..."
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Anthropic (Claude) API Key</label>
                      <input 
                        type="password" 
                        value={apiKeys.anthropic}
                        onChange={(e) => setApiKeys({...apiKeys, anthropic: e.target.value})}
                        placeholder="sk-ant-..."
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                      />
                  </div>
               </div>
            </div>
           )}

          {/* DEPLOY */}
          {activeTab === 'deploy' && (
            <div className="space-y-8">
              
              {/* Backend Code */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                    <Server size={16} className="text-blue-600"/> 
                    1. Self-Hosted Backend (Python/FastAPI)
                </h3>
                <p className="text-slate-500 text-sm mb-3">
                    Host this code on any server (VPS, Docker, Raspberry Pi). It keeps your data and API keys completely private.
                </p>
                <div className="bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
                    <div className="flex justify-between items-center px-4 py-2 bg-slate-950 border-b border-slate-800">
                        <span className="text-xs text-slate-400 font-mono">main.py</span>
                        <button onClick={() => navigator.clipboard.writeText(pythonBackendCode)} className="text-xs text-slate-400 hover:text-white flex gap-1 items-center"><Copy size={12}/> Copy Code</button>
                    </div>
                    <pre className="p-4 text-slate-300 text-xs font-mono overflow-x-auto max-h-80">
                        {pythonBackendCode}
                    </pre>
                </div>
              </div>

               {/* Widget Snippet */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                    <Code size={16} className="text-blue-600"/> 
                    2. Connect Frontend
                </h3>
                 <p className="text-slate-500 text-sm mb-3">
                    Copy this code into your website. Make sure to point the <code>apiUrl</code> to your new self-hosted server.
                </p>
                <div className="bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
                    <div className="flex justify-between items-center px-4 py-2 bg-slate-950 border-b border-slate-800">
                        <span className="text-xs text-slate-400 font-mono">index.html</span>
                        <button onClick={() => navigator.clipboard.writeText(embedCode)} className="text-xs text-slate-400 hover:text-white flex gap-1 items-center"><Copy size={12}/> Copy Code</button>
                    </div>
                    <pre className="p-4 text-slate-300 text-xs font-mono overflow-x-auto">
                        {embedCode}
                    </pre>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Dashboard;