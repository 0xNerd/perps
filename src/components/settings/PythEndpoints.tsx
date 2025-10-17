import { RadioGroup } from '@headlessui/react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useState } from 'react';

interface PythEndpointsProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function PythEndpoints({ isOpen, onToggle }: PythEndpointsProps) {
  const { pythMode, setPythMode } = useSettingsStore();
  const [selectedMode, setSelectedMode] = useState(pythMode);

  const options = [
    { id: 'hermes', name: 'Pythnet (Hermes)' },
    { id: 'pythnet', name: 'Pythnet' }
  ];

  const handleSave = () => {
    setPythMode(selectedMode);
  };

  return (
    <div>
      <div className="flex items-center justify-between cursor-pointer group duration-300" onClick={onToggle}>
        <div className="flex items-center gap-[5px]">
          <h6 className="text-white/70 !text-base !font-semibold group-hover:text-white">
            Pyth Pricing Endpoints
          </h6>
          <span className="bg-orange-500/10 uppercase text-orange-500 !font-bold px-[5px] py-1 rounded text-[10px] leading-none">
            {options.find(opt => opt.id === pythMode)?.name}
          </span>
        </div>
        <svg width="20" height="20" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"
          className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          <path d="M11.06 10.47 8 7.417 4.94 10.47 4 9.53l4-4 4 4-.94.94Z" fill="currentColor" className="text-white/70"/>
        </svg>
      </div>

      {isOpen && (
        <div className="mt-4">
          <RadioGroup value={selectedMode} onChange={setSelectedMode}>
            {options.map((option) => (
              <RadioGroup.Option
                key={option.id}
                value={option.id}
                className={({ checked }) =>
                  `relative flex cursor-pointer px-4 py-2 focus:outline-none rounded-lg transition-colors duration-200
                   ${checked ? 'bg-[#1C2630]' : 'hover:bg-[#1C2630]/50'}`
                }
              >
                {({ checked }) => (
                  <div className="flex w-full items-center justify-between">
                    <div className="flex items-center">
                      <div className="text-sm text-white/70">
                        {option.name}
                      </div>
                    </div>
                    {checked && (
                      <div className="text-orange-500">
                        <svg width="20" height="20" viewBox="0 0 24 24">
                          <path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                        </svg>
                      </div>
                    )}
                  </div>
                )}
              </RadioGroup.Option>
            ))}
          </RadioGroup>
          
          <button 
            className="w-full mt-4 px-4 py-2 bg-orange-500 text-white rounded-md font-semibold hover:bg-orange-600 transition-colors duration-200"
            onClick={handleSave}
          >
            Save Pricing Endpoint
          </button>
        </div>
      )}
    </div>
  );
} 