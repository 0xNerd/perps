import React, { FC } from 'react';
import { PositionAccount } from '@/lib/PositionAccount';
import { TPSLRow } from '@/components/Positions/TPSLRow';

interface TPSLControlsProps {
  position: PositionAccount;
  isPanelOpen: boolean;
  currentPrice: number;
  onToggleTPSL: (positionAddress: string) => void;
  onSetTPSL: (tp: string, sl: string) => Promise<void>;
  isSettingTPSL?: boolean;
  takeProfit: number | null;
  stopLoss: number | null;
}

export const TPSLControls: FC<TPSLControlsProps> = ({
  position,
  isPanelOpen,
  currentPrice,
  onToggleTPSL,
  onSetTPSL,
  isSettingTPSL,
  takeProfit,
  stopLoss
}) => {
  
  return (
    <>
      <TPSLRow 
        position={position} 
        onToggleTPSL={() => {
          console.log('Toggling TPSL for position:', position.owner.toString());
          onToggleTPSL(position.owner.toString());
        }} 
        onSetTPSL={async (tp, sl) => {
          console.log('Setting TPSL:', { tp, sl });
          await onSetTPSL(tp, sl);
        }}
        currentPrice={currentPrice}
        takeProfit={takeProfit}
        stopLoss={stopLoss}
        isPanelOpen={isPanelOpen}
        isSettingTPSL={isSettingTPSL}
      />
    </>
  );
}; 