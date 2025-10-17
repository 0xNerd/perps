'use client'
import { FC, useState } from 'react';
import { motion } from 'framer-motion';
import { useSettingsStore } from '@/stores/useSettingsStore';
import RpcEndpoints from '../settings/RpcEndpoints';
import PythEndpoints from '../settings/PythEndpoints';
import PnlSettings from '../settings/PnlSettings';
import SlippageTolerance from '../settings/SlippageTolerance';
import PriorityFee from '../settings/PriorityFee';

const PreferencesTab: FC = () => {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const { 
    rpcUrl, setRpcUrl,
    pythMode, setPythMode,
    pnlSettings,
    slippageTolerance, setSlippageTolerance,
    priorityFee, setPriorityFee
  } = useSettingsStore();

  return (
    <div className="flex-1 overflow-y-auto">
      <motion.div 
        className="p-6 space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
      >
        <RpcEndpoints 
          isOpen={activeSection === 'rpc'} 
          onToggle={() => setActiveSection(activeSection === 'rpc' ? null : 'rpc')}
          value={rpcUrl}
          onChange={setRpcUrl}
        />
        
        <hr className="border-white/10" />
        
        <PythEndpoints 
          isOpen={activeSection === 'pyth'} 
          onToggle={() => setActiveSection(activeSection === 'pyth' ? null : 'pyth')}
        />
        
        <hr className="border-white/10" />
        
        <PnlSettings 
          isOpen={activeSection === 'pnl'} 
          onToggle={() => setActiveSection(activeSection === 'pnl' ? null : 'pnl')}
        />
        
        <hr className="border-white/10" />
        
        <SlippageTolerance 
          isOpen={activeSection === 'slippage'} 
          onToggle={() => setActiveSection(activeSection === 'slippage' ? null : 'slippage')}
        />
        
        <hr className="border-white/10" />
        
        <PriorityFee 
          isOpen={activeSection === 'priority'} 
          onToggle={() => setActiveSection(activeSection === 'priority' ? null : 'priority')}
          value={priorityFee}
          onChange={setPriorityFee}
        />
      </motion.div>
    </div>
  );
};

export default PreferencesTab;