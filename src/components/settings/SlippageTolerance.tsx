import { useSettingsStore } from '@/stores/useSettingsStore';

interface SlippageToleranceProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function SlippageTolerance({ isOpen, onToggle }: SlippageToleranceProps) {
  const { slippageTolerance, setSlippageTolerance } = useSettingsStore();
  const presetValues = ['0.1', '0.5', '0.8'];

  const displaySlippage = (slippageTolerance * 100).toFixed(1);
  const showWarning = parseFloat(displaySlippage) < 0.3;

  const handleSlippageChange = (value: string) => {
    const numericValue = parseFloat(value);
    if (!isNaN(numericValue)) {
      setSlippageTolerance(numericValue / 100);
    }
  };

  const adjustSlippage = (increment: boolean) => {
    const currentValue = parseFloat(displaySlippage);
    const newValue = increment 
      ? currentValue + 0.1 
      : Math.max(0, currentValue - 0.1);
    setSlippageTolerance(newValue / 100);
  };

  return (
    <div>
      <div 
        className="flex items-center justify-between cursor-pointer group duration-300"
        onClick={onToggle}
      >
        <div className="flex items-center gap-[5px]">
          <h6 className="text-white/70 !text-base !font-semibold group-hover:text-white">
            Slippage Tolerance
          </h6>
          <span className="bg-orange-500/10 uppercase text-orange-500 !font-bold px-[5px] py-1 rounded text-[10px] leading-none">
            {displaySlippage}%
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
          <div className="relative">
            <input
              type="text"
              inputMode="decimal"
              className="w-full bg-[#1C2630] text-white/80 rounded-lg px-4 py-2 outline-none 
                focus:ring-2 focus:ring-orange-500/20 transition-all duration-200"
              value={displaySlippage}
              onChange={(e) => handleSlippageChange(e.target.value)}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
              <button 
                className="p-1.5 hover:bg-[#232D38] rounded-md transition-colors duration-200"
                onClick={() => adjustSlippage(true)}
              >
                <svg width="8" height="6" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1.5 6.25 6 1.75l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/60"/>
                </svg>
              </button>
              <button 
                className="p-1.5 hover:bg-[#232D38] rounded-md transition-colors duration-200"
                onClick={() => adjustSlippage(false)}
              >
                <svg width="8" height="6" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1.5 1.75 6 6.25l4.5-4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/60"/>
                </svg>
              </button>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            {presetValues.map((value) => (
              <button
                key={value}
                onClick={() => handleSlippageChange(value)}
                className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all duration-200 ${
                  displaySlippage === value
                    ? 'bg-orange-500/10 text-orange-500'
                    : 'bg-[#1C2630] text-white/70 hover:bg-[#232D38]'
                }`}
              >
                {value}%
              </button>
            ))}
          </div>

          {showWarning && (
            <div className="mt-3 flex items-center gap-2 bg-orange-500/10 text-orange-500 px-3 py-2 rounded-lg">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
              <span className="text-xs">
                Transactions may fail if slippage is less than 0.3%.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}