import { Switch } from '@headlessui/react';
import { useSettingsStore } from '@/stores/useSettingsStore';

interface PnlSettingsProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function PnlSettings({ isOpen, onToggle }: PnlSettingsProps) {
  const { pnlSettings } = useSettingsStore();

  const settingsConfig = [
    {
      key: 'pnlWithFees',
      label: 'PnL with Fees',
      value: pnlSettings.pnlWithFees,
      onChange: pnlSettings.setPnlWithFees
    },
  ];

  return (
    <div>
      <div 
        className="flex items-center justify-between cursor-pointer group duration-300"
        onClick={onToggle}
      >
        <div className="flex items-center gap-[5px]">
          <h6 className="text-white/70 !text-base !font-semibold group-hover:text-white">
            Pnl Settings
          </h6>
          <span className="bg-orange-500/10 uppercase text-orange-500 !font-bold px-[5px] py-1 rounded text-[10px] leading-none">
            toggle enable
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
        <div className="mt-4 space-y-4">
          {settingsConfig.map(({ key, label, value, onChange }) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-sm text-white/70">{label}</span>
              <Switch
                checked={value}
                onChange={onChange}
                className={`${
                  value ? 'bg-orange-500' : 'bg-[#1C2630]'
                } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500/20`}
              >
                <span
                  className={`${
                    value ? 'translate-x-6' : 'translate-x-1'
                  } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                />
              </Switch>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 