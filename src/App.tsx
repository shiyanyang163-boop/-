import React, { useState } from 'react';
import { BookOpen, TrendingUp, Settings as SettingsIcon } from 'lucide-react';
import Journal from './components/Journal';
import Trends from './components/Trends';
import Settings from './components/Settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<'journal' | 'trends' | 'settings'>('journal');

  return (
    <div className="h-screen w-full max-w-md mx-auto bg-[#fdfbf7] flex flex-col relative shadow-2xl overflow-hidden sm:border-x sm:border-gray-200">
      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {activeTab === 'journal' && <Journal />}
        {activeTab === 'trends' && <Trends />}
        {activeTab === 'settings' && <Settings />}
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 w-full bg-[#fdfbf7] border-t border-dashed border-gray-300 flex justify-around items-center p-3 pb-safe z-50">
        <button 
          onClick={() => setActiveTab('journal')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'journal' ? 'text-[#d97757]' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <BookOpen size={24} strokeWidth={activeTab === 'journal' ? 2.5 : 2} />
          <span className="text-[10px] font-bold uppercase tracking-wider">日志</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('trends')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'trends' ? 'text-[#d97757]' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <TrendingUp size={24} strokeWidth={activeTab === 'trends' ? 2.5 : 2} />
          <span className="text-[10px] font-bold uppercase tracking-wider">趋势</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'settings' ? 'text-[#d97757]' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <SettingsIcon size={24} strokeWidth={activeTab === 'settings' ? 2.5 : 2} />
          <span className="text-[10px] font-bold uppercase tracking-wider">设置</span>
        </button>
      </nav>
    </div>
  );
}

