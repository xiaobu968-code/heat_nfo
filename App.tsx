import React, { useState } from 'react';
import { Tab } from './types';
import { Dashboard } from './components/Dashboard';
import { CodeBlock } from './components/CodeBlock';
import { AiAnalysis } from './components/AiAnalysis';
import { Activity, FileCode, BrainCircuit, Waves } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <Waves className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg tracking-tight text-white">FNO Heat Lab</h1>
                        <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Neural Operator Research</p>
                    </div>
                </div>

                <div className="flex gap-1 bg-slate-800/50 p-1 rounded-lg border border-slate-700/50">
                    <button 
                        onClick={() => setActiveTab(Tab.DASHBOARD)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === Tab.DASHBOARD ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                        <Activity size={16} /> Results
                    </button>
                    <button 
                        onClick={() => setActiveTab(Tab.CODE)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === Tab.CODE ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                        <FileCode size={16} /> Code
                    </button>
                    <button 
                        onClick={() => setActiveTab(Tab.ANALYSIS)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === Tab.ANALYSIS ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                        <BrainCircuit size={16} /> Analysis
                    </button>
                </div>
            </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === Tab.DASHBOARD && <Dashboard />}
        {activeTab === Tab.CODE && (
            <div className="animate-fade-in max-w-4xl mx-auto">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-slate-100">Model Implementation</h2>
                    <p className="text-slate-400 mt-2">
                        PyTorch implementation of the Fourier Neural Operator (FNO2d) trained on synthetic heat diffusion data.
                        The model maps the initial condition $u(x,0)$ to the diffused state $u(x, T)$.
                    </p>
                </div>
                <CodeBlock />
            </div>
        )}
        {activeTab === Tab.ANALYSIS && (
            <div className="animate-fade-in max-w-4xl mx-auto">
                 <div className="mb-6">
                    <h2 className="text-2xl font-bold text-slate-100">AI Research Assistant</h2>
                    <p className="text-slate-400 mt-2">
                        Ask questions about the code, the physics of the heat equation, or the architecture of the FNO.
                    </p>
                </div>
                <AiAnalysis />
            </div>
        )}
      </main>
    </div>
  );
};

export default App;
