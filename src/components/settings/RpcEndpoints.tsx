import { RadioGroup } from '@headlessui/react';
import { useState } from 'react';

interface RpcEndpointsProps {
  isOpen: boolean;
  onToggle: () => void;
  value: string;
  onChange: (value: string) => void;
}

export default function RpcEndpoints({ isOpen, onToggle, value, onChange }: RpcEndpointsProps) {
  const options = [
    { id: 'helius', name: 'Helius', url: process.env.NEXT_PUBLIC_RPC_URL || 'https://margalit-sra3nr-fast-devnet.helius-rpc.com' },
    { id: 'triton', name: 'Triton', url: 'https://rpc.triton.one' },
    { id: 'custom', name: 'Custom RPC', url: '' }
  ];

  const [customUrl, setCustomUrl] = useState('');
  const [selectedId, setSelectedId] = useState(() => {
    const current = options.find(opt => opt.url === value);
    return current?.id || 'helius';
  });

  const currentOption = options.find(opt => opt.url === value) || options[0];

  const handleSave = () => {
    const option = options.find(opt => opt.id === selectedId);
    if (option) {
      if (option.id === 'custom' && customUrl) {
        onChange(customUrl);
      } else if (option.url) {
        onChange(option.url);
      }
    }
  };

  return (
    <div>
      <div 
        className="flex items-center justify-between cursor-pointer group duration-300"
        onClick={onToggle}
      >
        <div className="flex items-center gap-[5px]">
          <h6 className="text-white/70 !text-base !font-semibold group-hover:text-white">
            Rpc Endpoints
          </h6>
          <span className="bg-orange-500/10 uppercase text-orange-500 !font-bold px-[5px] py-1 rounded text-[10px] leading-none">
            {currentOption.name}
          </span>
        </div>
        <svg 
          width="20" height="20" 
          viewBox="0 0 16 16" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        >
          <path d="M11.06 10.47 8 7.417 4.94 10.47 4 9.53l4-4 4 4-.94.94Z" fill="currentColor" className="text-white/70"/>
        </svg>
      </div>

      {isOpen && (
        <div className="mt-4">
          <RadioGroup value={selectedId} onChange={setSelectedId}>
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

          {selectedId === 'custom' && (
            <div className="mt-4">
              <div className="flex justify-between mb-2">
                <p className="text-sm text-white/70">Enter RPC endpoint</p>
                <div className="cursor-pointer" title="For Example: https://devnet.helius-rpc.com">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 7.667V11m0-5.993.007-.008M8 14.667A6.667 6.667 0 1 0 8 1.334a6.667 6.667 0 0 0 0 13.333Z" 
                          stroke="#FFFFFF66" strokeWidth="1.667" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
              <input
                type="text"
                placeholder="Enter custom RPC url"
                className="w-full bg-[#1C2630] rounded-lg px-3 py-2 text-white/70 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all duration-200"
                pattern="https?://.+"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
              />
              <button
                className="w-full mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors duration-200"
                onClick={handleSave}
              >
                Set RPC
              </button>
            </div>
          )}

          {selectedId !== 'custom' && (
            <button
              className="w-full mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors duration-200"
              onClick={handleSave}
            >
              Save Changes
            </button>
          )}
        </div>
      )}
    </div>
  );
} 