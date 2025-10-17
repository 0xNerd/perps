import { useState, useEffect } from 'react';
import { Tab } from '@headlessui/react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { getRecentFees } from '@/utils/utils';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';

interface PriorityFeeProps {
  isOpen: boolean;
  onToggle: () => void;
  value: number;
  onChange: (priorityFee: number) => void;
}

export default function PriorityFee({ isOpen, onToggle }: PriorityFeeProps) {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const { priorityFee, setPriorityFee } = useSettingsStore();
  const [feeMode, setFeeMode] = useState('dynamic');
  const [maxCap, setMaxCap] = useState(priorityFee.toFixed(9));
  const [estimatedFee, setEstimatedFee] = useState<number | null>(null);

  useEffect(() => {
    const fetchRecentFees = async () => {
      if (feeMode === 'dynamic') {
        const fees = await getRecentFees(connection, [publicKey!]);
        if (fees && fees.length > 0) {
          const medianFee = fees[Math.floor(fees.length / 2)].prioritizationFee;
          setEstimatedFee(medianFee / 1e9);
          setPriorityFee(medianFee / 1e9);
        }
      }
    };

    fetchRecentFees();
    const interval = setInterval(fetchRecentFees, 10000);
    return () => clearInterval(interval);
  }, [connection, feeMode]);

  const handleSave = () => {
    if (feeMode === 'manual') {
      const feeValue = parseFloat(maxCap);
      if (!isNaN(feeValue)) {
        setPriorityFee(feeValue);
      }
    }
  };

  const adjustFee = (increment: boolean) => {
    const currentValue = parseFloat(maxCap);
    if (!isNaN(currentValue)) {
      const newValue = increment 
        ? currentValue + 0.001 
        : Math.max(0, currentValue - 0.001);
      setMaxCap(newValue.toFixed(3));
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
            Priority Fee
          </h6>
          <span className="bg-orange-500/10 uppercase text-orange-500 !font-bold px-[5px] py-1 rounded text-[10px] leading-none">
            {feeMode.toUpperCase()}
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
          <p className="text-white/50 text-sm mb-4">
            Extra fee that you can add to your transactions for faster approval in times of congestion.
          </p>

          <Tab.Group>
            <Tab.List className="flex rounded-lg bg-[#1C2630] p-1">
              <Tab
                className={({ selected }) =>
                  `w-full rounded-lg py-2 text-sm font-bold leading-5 transition-colors duration-200
                  ${selected 
                    ? 'bg-orange-500 text-white' 
                    : 'text-white/70 hover:bg-[#232D38]'
                  }`
                }
                onClick={() => setFeeMode('dynamic')}
              >
                DYNAMIC
              </Tab>
              <Tab
                className={({ selected }) =>
                  `w-full rounded-lg py-2 text-sm font-bold leading-5 transition-colors duration-200
                  ${selected 
                    ? 'bg-orange-500 text-white' 
                    : 'text-white/70 hover:bg-[#232D38]'
                  }`
                }
                onClick={() => setFeeMode('manual')}
              >
                MANUAL
              </Tab>
            </Tab.List>
          </Tab.Group>

          {feeMode === 'manual' ? (
            <div className="mt-4">
              <div className="relative">
                <input
                  type="text"
                  inputMode="decimal"
                  className="w-full bg-[#1C2630] text-white/80 rounded-md px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500/20"
                  placeholder="Max cap"
                  value={maxCap}
                  onChange={(e) => setMaxCap(e.target.value)}
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                  <button 
                    className="p-1.5 hover:bg-[#232D38] rounded-md transition-colors duration-200"
                    onClick={() => adjustFee(true)}
                  >
                    <svg width="8" height="6" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1.5 6.25 6 1.75l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/60"/>
                    </svg>
                  </button>
                  <button 
                    className="p-1.5 hover:bg-[#232D38] rounded-md transition-colors duration-200"
                    onClick={() => adjustFee(false)}
                  >
                    <svg width="8" height="6" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1.5 1.75 6 6.25l4.5-4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/60"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <p className="text-white/50 text-sm mt-4">
            Est. Fee: <span className="font-inter text-white/70 font-bold">
              {feeMode === 'dynamic' && estimatedFee 
                ? `${estimatedFee.toFixed(6)} SOL`
                : `${maxCap} SOL`
              }
            </span>
          </p>

          <button 
            className="w-full mt-4 px-4 py-2 bg-orange-500 text-white rounded-md font-semibold hover:bg-orange-600 transition-colors duration-200"
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      )}
    </div>
  );
} 