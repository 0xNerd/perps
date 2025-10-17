import { useState } from 'react';
import { Dialog } from '@headlessui/react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import RpcEndpoints from '../settings/RpcEndpoints';
import PythEndpoints from '../settings/PythEndpoints';
import PnlSettings from '../settings/PnlSettings';
import SlippageTolerance from '../settings/SlippageTolerance';
import PriorityFee from '../settings/PriorityFee';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const { 
    rpcUrl, setRpcUrl,
    pythMode, setPythMode,
    pnlSettings,
    slippageTolerance, setSlippageTolerance,
    priorityFee, setPriorityFee
  } = useSettingsStore();

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/80" aria-hidden="true" />
      
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-md rounded-lg bg-[#1C2125] shadow-xl">
          {/* Header */}
          <div className="flex justify-between items-center px-5 py-[15px]">
            <h2 className="text-[#ffffffb3] text-xl font-inter leading-[32px] font-semibold">
              Settings
            </h2>
            <button onClick={onClose} className="text-[#737373]">
              <svg width="20" height="20" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8.172 13.828 11.001 11m0 0 2.828-2.828M11.001 11 8.172 8.172M11.001 11l2.828 2.828M11 21c5.523 0 10-4.477 10-10S16.523 1 11 1 1 5.477 1 11s4.477 10 10 10Z" 
                      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>

          <hr className="border-white/10" />

          {/* Content */}
          <div className="overflow-auto custom-scrollbar max-h-[70vh]">
            <div className="px-5 pt-[10px] pb-5">
              <RpcEndpoints 
                isOpen={activeSection === 'rpc'} 
                onToggle={() => setActiveSection(activeSection === 'rpc' ? null : 'rpc')}
                value={rpcUrl}
                onChange={setRpcUrl}
              />
              
              <hr className="my-4 border-white/10" />
              
              <PythEndpoints 
                isOpen={activeSection === 'pyth'} 
                onToggle={() => setActiveSection(activeSection === 'pyth' ? null : 'pyth')}
              />
              
              <hr className="my-4 border-white/10" />
              
              <PnlSettings 
                isOpen={activeSection === 'pnl'} 
                onToggle={() => setActiveSection(activeSection === 'pnl' ? null : 'pnl')}
              />
              
              <hr className="my-4 border-white/10" />
              
              <SlippageTolerance 
                isOpen={activeSection === 'slippage'} 
                onToggle={() => setActiveSection(activeSection === 'slippage' ? null : 'slippage')}
              />
              
              <hr className="my-4 border-white/10" />
              
              <PriorityFee 
                isOpen={activeSection === 'priority'} 
                onToggle={() => setActiveSection(activeSection === 'priority' ? null : 'priority')}
                value={priorityFee}
                onChange={setPriorityFee}
              />
            </div>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}