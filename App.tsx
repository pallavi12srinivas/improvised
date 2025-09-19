import React, { useState } from 'react';
import { ShieldCheck, Fingerprint, Droplets, History as HistoryIcon } from 'lucide-react';
import { DeepfakeDetector } from './components/DeepfakeDetector';
import { WatermarkTool } from './components/WatermarkTool';
import { History } from './components/History';

type Tab = 'detector' | 'watermarker' | 'history';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('detector');

  const TabButton = ({ tabName, label, icon: Icon }: { tabName: Tab; label: string; icon: React.ElementType }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`flex items-center justify-center gap-2 px-4 py-3 font-semibold rounded-t-lg transition-all duration-300 w-full md:w-auto
        ${activeTab === tabName 
          ? 'bg-brand-dark-secondary text-brand-accent border-b-2 border-brand-accent' 
          : 'bg-transparent text-brand-light/70 hover:bg-brand-dark-secondary/50 hover:text-brand-light'}`}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-brand-dark font-sans">
      <header className="py-6 px-4 md:px-8 bg-brand-dark-secondary/30 border-b border-brand-light/10">
        <div className="container mx-auto flex items-center gap-4">
          <ShieldCheck className="w-10 h-10 text-brand-accent" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-brand-light tracking-wide">Aegis</h1>
            <p className="text-sm text-brand-light/60 font-mono">Deepfake Detection & Prevention System</p>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto p-4 md:p-8">
        <div className="flex flex-col md:flex-row border-b border-brand-light/10 mb-8">
          <TabButton tabName="detector" label="Detector" icon={Fingerprint} />
          <TabButton tabName="watermarker" label="Prevention Watermark" icon={Droplets} />
          <TabButton tabName="history" label="History" icon={HistoryIcon} />
        </div>
        
        <div className="transition-opacity duration-500">
          {activeTab === 'detector' && <DeepfakeDetector />}
          {activeTab === 'watermarker' && <WatermarkTool />}
          {activeTab === 'history' && <History />}
        </div>
      </main>

      <footer className="text-center p-4 text-brand-light/40 font-mono text-xs mt-8">
        <p>Aegis System &copy; {new Date().getFullYear()}. For research and demonstration purposes only.</p>
      </footer>
    </div>
  );
};

export default App;