'use client';

import { FC, useState, useEffect } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { useModalStore } from '@/stores/useModalStore';
import { useGlobalStore } from "@/stores/store";
import { PositionAccount } from '@/lib/PositionAccount';
import { OrderAccount } from '@/lib/OrderAccount';
import { PoolAccount } from '@/lib/PoolAccount';

import { closePosition } from '@/actions/closePosition';
import { useSettingsStore } from '@/stores/useSettingsStore';


import { getAllUserData, getIndexerUserData } from "@/hooks/storeHelpers/fetchUserData";
import PositionsTable from '@/components/Positions/PositionsTables';
import OrdersTable from '@/components/Orders/OrdersTable';

import { cancelLimitOrder } from '@/actions/cancelLimitOrder';
import { cancelTriggerOrder } from '@/actions/cancelTriggerOrder';
import { HistoryAccount } from '@/lib/HistoryAccount';
import TraderHistoryTable from '@/components/History/TraderHistoryTable';
import { UserAccount } from '@/lib/UserAccount';
import { EventTypes } from '@/lib/types';
import { BN } from '@coral-xyz/anchor';
import { editLimitOrder } from '@/actions/editLimitOrder';
import { editTriggerOrder } from '@/actions/editTriggerOrder';

interface Props {
  poolData: Record<string, PoolAccount>;
  userData: UserAccount;
}

type Tab = 'positions' | 'orders' | 'history';


const TabButton: FC<{
  tab: Tab;
  activeTab: Tab;
  count?: number;
  onClick: (tab: Tab) => void;
}> = ({ tab, activeTab, count = 0, onClick }) => {
  const isActive = activeTab === tab;
  
  return (
    <button
      onClick={() => onClick(tab)}
      className="relative group h-full px-5 transition-all"
    >
      {/* Hover and Active Background */}
      <div className={`absolute inset-0 transition-all duration-300
        ${isActive 
          ? 'bg-gradient-to-b from-orange-500/10 via-orange-500/5 to-transparent' 
          : 'hover:bg-white/[0.02]'
        }`}
      />
      
      {/* Content Container */}
      <div className="relative h-full flex items-center justify-center">
        <div className="flex items-center gap-2">
          {/* Tab Name */}
          <span className={`capitalize text-xs font-medium tracking-wide transition-colors
            ${isActive 
              ? 'text-orange-400' 
              : 'text-white/40 group-hover:text-white/60'
            }`}
          >
            {tab}
          </span>
          
          {/* Count Badge */}
          {count > 0 && (
            <div className={`flex items-center justify-center transition-all
              ${isActive 
                ? 'bg-orange-500/20 text-orange-400' 
                : 'bg-white/5 text-white/40 group-hover:text-white/60'
              } min-w-[20px] h-[18px] px-1.5 rounded-full`}
            >
              <span className="text-[10px] font-medium">
                {count}
              </span>
            </div>
          )}
        </div>

        {/* Bottom Indicator */}
        <div className={`absolute bottom-0 inset-x-0 transition-all duration-300
          ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
        >
          {/* Line */}
          <div className={`absolute bottom-0 inset-x-0 h-[2px] transition-transform duration-300
            ${isActive 
              ? 'scale-x-100 bg-orange-500' 
              : 'scale-x-0 group-hover:scale-x-100 bg-white/10'
            }`}
          />
          
          {/* Glow Effect */}
          {isActive && (
            <div className="absolute bottom-0 inset-x-0 h-[2px] bg-orange-400/50 blur-sm" />
          )}
        </div>
      </div>
    </button>
  );
};

const OpenPositions: FC<Props> = (props) => {

  const setUserData = useGlobalStore((state) => state.setUserData);
  const showChartPositions = useSettingsStore((state) => state.showChartPositions);
  const setShowChartPositions = useSettingsStore((state) => state.setShowChartPositions);

  const { publicKey } = useWallet();
  const { connection } = useConnection();
  const walletContextState = useWallet();
  const [activeTab, setActiveTab] = useState<Tab>('positions');
  const [positions, setPositions] = useState<PositionAccount[]>([]);
  const [pool, setPool] = useState<PoolAccount>();
  const [orders, setOrders] = useState<OrderAccount[]>([]);
  const [history, setHistory] = useState<HistoryAccount[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { openLoginModal } = useModalStore();


  useEffect(() => {
    if (Object.values(props.poolData).length > 0) {
      setPool(Object.values(props.poolData)[0]);
    }
  }, [props.poolData]);

  useEffect(() => {
    const fetchData = async () => {
      if (!publicKey || !props.userData) {
        setPositions([]);
        setOrders([]);
        setHistory([]);
        return;
      }

      setIsLoading(true);
      try {
        // Add a null check and default to empty array if positions don't exist
        setPositions(props.userData.positions || []);
        setOrders(props.userData.orders || []);
        setHistory(props.userData.traderHistory || []);

      } catch (error) {
        console.error('Error fetching positions:', error);
        setPositions([]);
        setOrders([]);
        setHistory([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [publicKey, props.userData]);

  

  const getEmptyStateMessage = () => {
    switch (activeTab) {
      case 'positions':
        return 'No open positions';
      case 'orders':
        return 'No pending orders';
      case 'history':
        return 'No position history';
      default:
        return 'No data';
    }
  };


  const handleClose = async (position?: PositionAccount, order?: OrderAccount) => {
    if (!publicKey || !pool) return;
    let txid = null;
    
    try {
      if (activeTab === 'orders') {
        if (order?.eventType === EventTypes.Limit) {
          await cancelLimitOrder(
            walletContextState,
            connection,
            pool,
            order!,
            order!.collateralToken,
            order!.token,
            () => getIndexerUserData(walletContextState.publicKey!),
            setUserData
          );
        } else if (order?.eventType === EventTypes.StopLoss || order?.eventType === EventTypes.TakeProfit) {
          await cancelTriggerOrder(
            walletContextState,
            connection,
            pool,
            order!,
            order!.collateralToken,
            order!.token,
            () => getIndexerUserData(walletContextState.publicKey!),
            setUserData
          );
        }
      } else {
        await closePosition(
          walletContextState,
          connection, 
          position!,
          pool,
          position!.collateralToken,
          position!.token,
          useSettingsStore.getState().slippageTolerance,
          () => getIndexerUserData(walletContextState.publicKey!),
          setUserData
        );
      }

    } catch (error) {
      console.error('Error closing position/order:', error);
    }
  };

  const editOrder = async (position?: PositionAccount, order?: OrderAccount, price?: number) => {
    if (!publicKey || !pool) return;
    let txid = null;
    
    try {
      if (activeTab === 'orders') {
        if (order?.eventType === EventTypes.Limit) {
          txid = await editLimitOrder(
            walletContextState,
            connection,
            pool,
            order!.collateralToken,
            order!.token,
            price!,
            order!,
            () => getIndexerUserData(walletContextState.publicKey!),
            setUserData
          );
        } else if (order?.eventType === EventTypes.StopLoss || order?.eventType === EventTypes.TakeProfit) {
          txid = await editTriggerOrder(
            walletContextState,
            connection,
            pool,
            order!.collateralToken,
            order!.token,
            price!,
            order!,
            () => getIndexerUserData(walletContextState.publicKey!),
            setUserData
          );
        }
      } 
      console.log('txid from response', txid);
      // Confirm transaction and update data regardless of type
      const latestBlockhash = await connection.getLatestBlockhash();
      await connection.confirmTransaction({
        signature: txid!,
        blockhash: latestBlockhash.blockhash,
        lastValidBlockHeight: latestBlockhash.lastValidBlockHeight
      }, 'finalized');

      const uData = await getAllUserData(connection, publicKey, props.poolData);
      setUserData(uData);
    } catch (error) {
      console.error('Error closing position/order:', error);
    }
  };


  const renderContent = () => {
    if (activeTab === 'orders') {
      return <OrdersTable orders={orders} onClose={handleClose} isLoading={isLoading} editOrder={editOrder} />;
    }
    
    if (activeTab === 'history') {
      return <TraderHistoryTable history={history} isLoading={isLoading} />;
    }

    return (
      <PositionsTable 
        positions={positions}
        orders={orders}
        pool={pool!}
        onClose={handleClose}
        isLoading={isLoading}
        userData={props.userData}
        poolData={props.poolData}
      />
    );
  };

  const isEmpty = () => {
    switch (activeTab) {
      case 'positions':
        return positions.length === 0;
      case 'orders':
        return orders.length === 0;
      case 'history':
        return history.length === 0;
      default:
        return true;
    }
  };

  const renderMainContent = () => {
    if (!publicKey) {
      return (
        <div className="flex flex-col items-center justify-center h-full min-h-[200px]">
          <span className="text-sm text-white/40">Connect your wallet to see your trades</span>
          <div className="w-40 mt-4">
            <button 
              type="button"
              onClick={openLoginModal}
              className="w-full px-4 py-1.5 rounded-lg bg-orange-500/20
                        duration-200 ease-in-out
                        border border-transparent hover:border-orange-400
                        shadow-lg 
                        disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-sm font-semibold text-orange-400">
                Connect Wallet
              </span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center min-h-[200px]">
            <span className="text-sm text-white/40">Loading {activeTab}...</span>
          </div>
        ) : isEmpty() ? (
          <div className="flex-1 flex items-center justify-center min-h-[200px]">
            <span className="text-center text-sm text-white/40">
              {getEmptyStateMessage()}
            </span>
          </div>
        ) : (
          <div className="flex-1 min-h-0">
            {renderContent()}
          </div>
        )}
      </div>
    );
  };


  return (
    <div className="flex flex-col h-full">
      <div className="flex h-[38px] w-full items-center justify-between bg-[#131B24] border-b border-white/5">
        {/* Tabs Container */}
        <div className="flex h-full">
          <TabButton 
            tab="positions" 
            activeTab={activeTab}
            count={positions.length}
            onClick={setActiveTab}
          />
          <TabButton 
            tab="orders" 
            activeTab={activeTab}
            count={orders.length}
            onClick={setActiveTab}
          />
          <TabButton 
            tab="history" 
            activeTab={activeTab}
            onClick={setActiveTab}
          />
        </div>
        
        {/* Position visibility toggle */}
        <div className="flex items-center gap-2 px-4">
          <span className="hidden sm:block text-xs font-medium text-white/40">
            Chart Positions
          </span>
          <button
            onClick={() => setShowChartPositions(!showChartPositions)}
            className={`relative w-9 h-5 rounded-full transition-all duration-300
              ${showChartPositions 
                ? 'bg-gradient-to-r from-orange-500 to-orange-600' 
                : 'bg-[#1C2630]'}`}
          >
            {/* Switch Knob */}
            <div className={`absolute top-1 left-1 w-3 h-3 rounded-full transition-all duration-300
              ${showChartPositions 
                ? 'translate-x-4 bg-white shadow-lg shadow-orange-500/20' 
                : 'translate-x-0 bg-white/80'}`}
            />
            
            {/* Toggle Glow */}
            {showChartPositions && (
              <div className="absolute inset-0 rounded-full bg-orange-400/20 blur-md -z-10" />
            )}
          </button>
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 min-h-0 overflow-auto">
        {renderMainContent()}
      </div>
    </div>
  );
};

export default OpenPositions;
