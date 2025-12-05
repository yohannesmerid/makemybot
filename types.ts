export interface DocumentFile {
  id: string;
  name: string;
  size: number;
  content: string; // Storing text content directly for client-side RAG simulation
  uploadDate: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface WidgetConfig {
  title: string;
  primaryColor: string;
  welcomeMessage: string;
}

export interface ApiKeys {
  google: string;
  openai: string;
  mistral: string;
  anthropic: string;
}