'use client';

import { FC, useState } from 'react';
import { PositionAccount } from '@/lib/PositionAccount';
import { PoolAccount } from '@/lib/PoolAccount';
import { getSymbol, getTokenIcon, asToken } from '@/lib/Token';
import { setTpSl } from '@/actions/setTpSl';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import CollateralPanel from './CollateralPanel';
import { calculatePositionValue } from '@/utils/positionCalculations';
import { usePositionCalculations } from '@/hooks/usePositionCalculations';
import { DesktopPositionView } from '@/components/Positions/DesktopPositionView';
import { MobilePositionView } from '@/components/Positions/MobilePositionView';
import { TPSLControls } from '@/components/Positions/TPSLControls';
import { usePythPrices } from '@/hooks/usePythPrices';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { UserAccount } from '@/lib/UserAccount';
import { Side } from '@/lib/types';
import { OrderAccount } from '@/lib/OrderAccount';
import { EventTypes } from '@/lib/types';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { getIndexerUserData } from '@/hooks/storeHelpers/fetchUserData';
import { useGlobalStore } from '@/stores/store';

interface Props {
  positions: PositionAccount[];
  orders: OrderAccount[];
  pool: PoolAccount;
  onClose: (position: PositionAccount) => void;
  isLoading: boolean;
  userData: UserAccount;
  poolData: Record<string, PoolAccount>;
}

type ActivePanel = {
  type: 'collateral' | 'tpsl' | null;
  positionId: string | null;
};

const PositionsTable: FC<Props> = ({ positions, orders, onClose, isLoading, pool, userData, poolData }) => {
  // Add pagination state
  const [desktopPage, setDesktopPage] = useState(1);
  const [mobilePage, setMobilePage] = useState(1);
  const desktopItemsPerPage = 10;
  const mobileItemsPerPage = 1;

  // Calculate pagination
  const desktopTotalPages = Math.ceil(positions.length / desktopItemsPerPage);
  const mobileTotalPages = positions.length;

  // Get paginated positions
  const desktopStartIndex = (desktopPage - 1) * desktopItemsPerPage;
  const mobileStartIndex = (mobilePage - 1) * mobileItemsPerPage;
  
  const desktopVisiblePositions = positions.slice(desktopStartIndex, desktopStartIndex + desktopItemsPerPage);
  const mobileVisiblePositions = positions.slice(mobileStartIndex, mobileStartIndex + mobileItemsPerPage);

  if (isLoading) {
    return <div className="flex h-full w-full items-center justify-center">
      <span className="text-sm">Loading positions...</span>
    </div>;
  }

  if (positions.length === 0) {
    return <div className="flex h-full w-full items-center justify-center">
      <span className="text-center text-sm">No open positions</span>
    </div>;
  }

  return (
    <div className="h-full w-full">
      {/* Desktop View */}
      <div className="hidden 2xl:flex 2xl:flex-col h-full">
        <TableHeader />
        <div className="flex-1 overflow-auto">
          <TableContent 
            positions={desktopVisiblePositions} 
            orders={orders} 
            onClose={onClose} 
            pool={pool} 
            userData={userData} 
            poolData={poolData} 
          />
        </div>

        {/* Desktop Pagination */}
        <div className="border-t border-white/5 bg-[#0F1318] px-4 py-3 flex items-center justify-between">
          <div className="text-xs text-white/50">
            {desktopStartIndex + 1} - {Math.min((desktopPage) * desktopItemsPerPage, positions.length)} of {positions.length}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDesktopPage(prev => Math.max(1, prev - 1))}
              disabled={desktopPage === 1}
              className="p-1 rounded-md hover:bg-[#232D38] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeftIcon className="w-4 h-4 text-gray-400" />
            </button>
            
            <div className="hidden xs:flex items-center">
              {Array.from({ length: desktopTotalPages }, (_, i) => i + 1)
                .filter(page => {
                  return page === 1 || 
                         page === desktopTotalPages || 
                         Math.abs(page - desktopPage) <= 1;
                })
                .map((page, index, array) => {
                  if (index > 0 && page - array[index - 1] > 1) {
                    return (
                      <span key={`ellipsis-${page}`} className="px-2 text-gray-400">...</span>
                    );
                  }
                  return (
                    <button
                      key={page}
                      onClick={() => setDesktopPage(page)}
                      className={`min-w-[2rem] px-2 py-1 rounded-md text-xs font-medium
                        ${desktopPage === page 
                          ? 'bg-orange-500/20 text-orange-400' 
                          : 'text-gray-400 hover:bg-[#232D38]'}`}
                    >
                      {page}
                    </button>
                  );
                })}
            </div>

            <button
              onClick={() => setDesktopPage(prev => Math.min(desktopTotalPages, prev + 1))}
              disabled={desktopPage === desktopTotalPages}
              className="p-1 rounded-md hover:bg-[#232D38] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRightIcon className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile View */}
      <div className="flex h-full w-full flex-col 2xl:hidden lg:pb-4">
        {/* Mobile Header with Navigation */}
        <div className="sticky top-0 z-10 bg-[#0F1318] border-b border-white/5">
          <div className="flex items-center justify-between p-3">
            <div className="text-xs text-white/50">
              Position {mobilePage} of {mobileTotalPages}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMobilePage(prev => Math.max(1, prev - 1))}
                disabled={mobilePage === 1}
                className="p-1 rounded-md hover:bg-[#232D38] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeftIcon className="w-4 h-4 text-gray-400" />
              </button>
              <button
                onClick={() => setMobilePage(prev => Math.min(mobileTotalPages, prev + 1))}
                disabled={mobilePage === mobileTotalPages}
                className="p-1 rounded-md hover:bg-[#232D38] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRightIcon className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Content */}
        <>
          <TableContent 
            positions={mobileVisiblePositions} 
            orders={orders} 
            onClose={onClose} 
            pool={pool} 
            userData={userData} 
            poolData={poolData} 
          />
        </>
      </div>
    </div>
  );
};

const TableHeader = () => (
  <div className="hidden 2xl:flex w-full">
    <div className="flex w-full items-center border-b border-[#1C2631] bg-[#131B24] py-4 px-2">
      <div className="w-[13%] text-xs text-gray-400">Position</div>
      <div className="w-[15%]"><span className="text-xs text-gray-400">PNL</span></div>
      <div className="w-[15%]"><span className="text-xs text-gray-400">Size/Value</span></div>
      <div className="w-[15%]"><span className="text-xs text-gray-400">Entry/Mark Price</span></div>
      <div className="w-[12%]"><span className="text-xs text-gray-400">Liq. Price</span></div>
      <div className="w-[10%]"><span className="text-xs text-gray-400">Collateral</span></div>
      <div className="w-[7%]"><span className="text-xs text-gray-400">TP</span></div>
      <div className="w-[7%]"><span className="text-xs text-gray-400">SL</span></div>
      <div className="w-[6%]"></div>
    </div>
  </div>
);

const TableContent: FC<{ 
  positions: PositionAccount[], 
  orders: OrderAccount[],
  onClose: (position: PositionAccount) => void, 
  pool: PoolAccount, 
  userData: UserAccount, 
  poolData: Record<string, PoolAccount> 
}> = ({ positions, orders, onClose, pool, userData, poolData }) => {
  const [activePanel, setActivePanel] = useState<ActivePanel>({ type: null, positionId: null });
  const [isSettingTPSL, setIsSettingTPSL] = useState(false);

  const walletContextState = useWallet();
  const { setUserData } = useGlobalStore();
  const { connection } = useConnection();
  const { calculateLiquidationPrice } = usePositionCalculations();
  const { prices } = usePythPrices();

  const { pnlSettings } = useSettingsStore();

  const handleSetTPSL = async (tp: string, sl: string) => {
    try {
      setIsSettingTPSL(true);
      
      const tpValue = tp ? parseFloat(tp) : undefined;
      const slValue = sl ? parseFloat(sl) : undefined;

      if (!tpValue && !slValue) return;

      const position = positions.find(p => p.owner.toString() === activePanel.positionId);
      if (!position) return;

      await setTpSl(
        walletContextState,
        connection,
        pool,
        position,
        () => getIndexerUserData(walletContextState.publicKey!),
        setUserData,
        tpValue,
        slValue,
      );

      setActivePanel({ type: null, positionId: null });
    } catch (error) {
      console.error('Error setting TP/SL:', error);
    } finally {
      setIsSettingTPSL(false);
    }
  };

  return (
    <>
      {positions.map((position: PositionAccount) => {
        if (!position) return null;

        const tokenE = asToken(position.token);
        const currentPrice = tokenE ? prices.get(tokenE) || 0 : 0;

        const sizeUsd = position.sizeUsd ? Number(position.sizeUsd) / 1e6 : 0;
        const collateralUsd = position.collateralUsd ? Number(position.collateralUsd) / 1e6 : 0;
        const price = position.price ? Number(position.price) / 1e6 : 0;
        
        const positionCustody = pool.getCustodyAccount(tokenE);
        const collateralCustody = pool.getCustodyAccount(position.collateralToken);
        const liquidationPrice = positionCustody ? 
          calculateLiquidationPrice(
            price,
            sizeUsd,
            collateralUsd,
            position.side === Side.Long ? 'long' : 'short',
            positionCustody
          ).toFixed(2) : 
          '0.00';

        const leverage = collateralUsd > 0 ? (sizeUsd / collateralUsd).toFixed(1) : '0';

        const { profitAmount, profitPercentage, currentValue } = calculatePositionValue({
          entryPrice: price,
          currentPrice,
          positionSizeUsd: sizeUsd,
          collateralUsd,
          isLong: position.side === Side.Long,
          custody: pool.getCustodyAccount(tokenE)!,
          withFees: pnlSettings.pnlWithFees
        });

        const tokenIcon = tokenE ? getTokenIcon(tokenE) : null;
        const tokenSymbol = tokenE ? getSymbol(tokenE) : 'Unknown';

        // Find take profit and stop loss orders for this position
        const positionOrders = orders.filter(order => 
          order.positionKey === position.address?.toString()
        );
        
        const takeProfitOrder = positionOrders.find(order => 
          order.eventType === EventTypes.TakeProfit
        );
        
        const stopLossOrder = positionOrders.find(order => 
          order.eventType === EventTypes.StopLoss
        );
        
        const takeProfit = takeProfitOrder ? takeProfitOrder.getTriggerPrice() : null;

        const stopLoss = stopLossOrder ? stopLossOrder.getTriggerPrice() : null;

        return (
          <div key={position.owner.toString()} className="flex flex-col w-full">
            {/* Desktop view - hidden on mobile */}
            <div className="hidden 2xl:block">
              <div className="relative">
                <DesktopPositionView
                  position={position}
                  tokenIcon={tokenIcon}
                  tokenSymbol={tokenSymbol}
                  price={price}
                  currentPrice={currentPrice}
                  sizeUsd={sizeUsd}
                  collateralUsd={collateralUsd}
                  liquidationPrice={liquidationPrice}
                  leverage={leverage}
                  onClose={onClose}
                  profitAmount={profitAmount}
                  profitPercentage={profitPercentage}
                  currentValue={currentValue}
                  takeProfit={takeProfit}
                  stopLoss={stopLoss}
                  onShowCollateral={() => setActivePanel(prev => 
                    prev.positionId === position.owner.toString() && prev.type === 'collateral'
                      ? { type: null, positionId: null }
                      : { type: 'collateral', positionId: position.owner.toString() }
                  )}
                  onToggleTPSL={(positionAddress) => setActivePanel(prev => 
                    prev.type === 'tpsl' && prev.positionId === positionAddress
                      ? { type: null, positionId: null }
                      : { type: 'tpsl', positionId: positionAddress }
                  )}
                />
                
                {activePanel.type === 'tpsl' && activePanel.positionId === position.owner.toString() && (
                  <div className="absolute right-0 top-full z-10 mt-2">
                    <TPSLControls
                      position={position}
                      currentPrice={currentPrice}
                      isPanelOpen={true}
                      onToggleTPSL={(positionAddress) => setActivePanel(prev => 
                        prev.type === 'tpsl' && prev.positionId === positionAddress
                          ? { type: null, positionId: null }
                          : { type: 'tpsl', positionId: positionAddress }
                      )}
                      onSetTPSL={handleSetTPSL}
                      isSettingTPSL={isSettingTPSL}
                      takeProfit={takeProfit}
                      stopLoss={stopLoss}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Mobile view - shown below 2xl breakpoint */}
            <div className="block 2xl:hidden px-2 pt-2">
              <MobilePositionView
                position={position}
                tokenIcon={tokenIcon}
                tokenSymbol={tokenSymbol}
                leverage={leverage}
                profitAmount={profitAmount}
                profitPercentage={profitPercentage}
                currentValue={currentValue}
                price={price}
                currentPrice={currentPrice}
                liquidationPrice={liquidationPrice}
                sizeUsd={sizeUsd}
                collateralUsd={collateralUsd}
                onClose={onClose}
                onShowCollateral={() => setActivePanel(prev => 
                  prev.positionId === position.owner.toString() && prev.type === 'collateral'
                    ? { type: null, positionId: null }
                    : { type: 'collateral', positionId: position.owner.toString() }
                )}
              />
            </div>

            <div className="flex flex-col space-y-3 2xl:space-y-0">
              <TPSLControls
                position={position}
                currentPrice={currentPrice}
                isPanelOpen={activePanel.type === 'tpsl' && activePanel.positionId === position.owner.toString()}
                onToggleTPSL={(positionAddress) => setActivePanel(prev => 
                  prev.type === 'tpsl' && prev.positionId === positionAddress
                    ? { type: null, positionId: null }
                    : { type: 'tpsl', positionId: positionAddress }
                )}
                onSetTPSL={handleSetTPSL}
                isSettingTPSL={isSettingTPSL}
                takeProfit={takeProfit}
                stopLoss={stopLoss}
              />

              {activePanel.type === 'collateral' && activePanel.positionId === position.owner.toString() && (
                <CollateralPanel
                  walletContextState={walletContextState}
                  connection={connection}
                  position={position} 
                  custody={positionCustody!}
                  collateralCustody={collateralCustody!}
                  pool={pool}
                  liquidationPrice={Number(liquidationPrice)}
                  collateralUsd={collateralUsd}
                  onDismiss={() => setActivePanel({ type: null, positionId: null })}
                  currentPrice={currentPrice}
                  userData={userData}
                  poolData={poolData}
                />
              )}
            </div>
          </div>
        );
      })}
    </>
  );
};

export default PositionsTable;