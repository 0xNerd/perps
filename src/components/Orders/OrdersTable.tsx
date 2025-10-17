import { FC, useMemo, useState } from 'react';
import { OrderAccount } from '@/lib/OrderAccount';
import { Side } from '@/lib/types';
import { MobileOrderView } from './MobileOrderView';
import { formatNumber } from '@/utils/formatters';
import { PriceEditor } from './PriceEditor';
import { EventTypes } from '@/lib/types';
import { getTokenIcon, getSymbol } from '@/lib/Token';
import { formatCreatedDate } from '@/utils/dateUtils';
import { Tooltip } from '@/components/common/tooltip';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface OrdersTableProps {
  orders: OrderAccount[];
  onClose: (position?: undefined, order?: OrderAccount) => Promise<void>;
  isLoading?: boolean;
  editOrder: (position?: undefined, order?: OrderAccount, price?: number) => Promise<void>;
}

const OrdersTable: FC<OrdersTableProps> = ({ orders, onClose, isLoading, editOrder }) => {
  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <span className="text-sm">Loading orders...</span>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <span className="text-center text-sm">No pending orders</span>
      </div>
    );
  }

  const getOrderTypeDetails = (order: OrderAccount) => {
    switch (order.eventType) {
      case EventTypes.Limit:
        return {
          label: 'Limit',
          icon: (
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          ),
          color: 'text-orange-500 bg-orange-500/10'
        };
      case EventTypes.StopLoss:
        return {
          label: 'SL',
          icon: (
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" />
            </svg>
          ),
          color: 'text-red-500 bg-red-500/10'
        };
      case EventTypes.TakeProfit:
        return {
          label: 'TP',
          icon: (
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          ),
          color: 'text-green-500 bg-green-500/10'
        };
      default:
        return null;
    }
  };

  // Desktop pagination
  const [desktopPage, setDesktopPage] = useState(1);
  const [mobilePage, setMobilePage] = useState(1);
  const desktopItemsPerPage = 10;
  const mobileItemsPerPage = 1;

  // Calculate desktop pagination
  const desktopTotalPages = Math.ceil(orders.length / desktopItemsPerPage);
  const desktopStartIndex = (desktopPage - 1) * desktopItemsPerPage;
  const desktopVisibleOrders = orders.slice(desktopStartIndex, desktopStartIndex + desktopItemsPerPage);

  // Calculate mobile pagination
  const mobileTotalPages = orders.length;
  const mobileStartIndex = (mobilePage - 1) * mobileItemsPerPage;
  const mobileVisibleOrders = orders.slice(mobileStartIndex, mobileStartIndex + mobileItemsPerPage);

  return (
    <div className="h-full w-full">
      {/* Desktop View */}
      <div className="hidden 2xl:flex 2xl:flex-col h-full">
        {/* Table Header and Content */}
        <div className="flex-1 overflow-auto">
          <div className="flex h-[50px] w-full items-center border-b border-white/5 py-3">
            <div className="flex basis-1/6 items-center justify-start px-3 text-xs font-normal text-white/50">
              Token
            </div>
            <div className="flex basis-1/6 items-center justify-start px-3 text-xs font-normal text-white/50">
              Position
            </div>
            <div className="flex basis-1/6 items-center justify-start px-3 text-xs font-normal text-white/50">
              Trigger Price
            </div>
            <div className="flex basis-1/6 items-center justify-start px-3 text-xs font-normal text-white/50">
              Size
            </div>
            <div className="flex basis-1/6 items-center justify-start px-3 text-xs font-normal text-white/50">
              Time
            </div>
            <div className="flex basis-1/6 items-center justify-end px-3" />
          </div>

          {desktopVisibleOrders.map((order, index) => {
            const triggerPrice = order.getTriggerPrice();
            const sizeUsd = order.getSizeUsdDelta();
            const leverage = order.getLeverage();
            const orderType = getOrderTypeDetails(order);

            return (
              <div key={`${order.owner.toString()}-${order.eventType}-${order.openTime}-${index}`} className="flex h-[50px] w-full items-center border-b border-white/5 py-3 hover:bg-white/5">
                <div className="flex basis-1/6 items-center space-x-2 px-3">
                  <div className="h-6 w-6 bg-[#0A0F14] rounded-lg flex items-center justify-center">
                    {getTokenIcon(order.token)}
                  </div>
                  <span className="text-sm font-medium text-white">
                    {getSymbol(order.token)}
                  </span>
                </div>
                <div className="flex basis-1/6 items-center space-x-2 px-3">
                  <div className={`flex items-center justify-center rounded-md px-2 py-1 text-xs font-medium ${
                    order.side === Side.Long
                      ? 'bg-green-500/10 text-green-500'
                      : 'bg-red-500/10 text-red-500'
                  }`}>
                    {order.side} {leverage}x
                  </div>
                  {orderType && (
                    <div className={`flex items-center space-x-1 rounded-md px-2 py-1 text-xs font-medium ${orderType.color}`}>
                      {orderType.icon}
                      <span>{orderType.label}</span>
                    </div>
                  )}
                </div>
                <div className="flex basis-1/6 items-center px-3">
                  <PriceEditor
                    order={order}
                    initialPrice={triggerPrice}
                    onEdit={editOrder}
                  />
                </div>
                <div className="flex basis-1/6 items-center px-3">
                  <span className="text-sm text-white">
                    ${formatNumber(sizeUsd)}
                  </span>
                </div>
                <div className="flex basis-1/6 items-center px-3">
                  <Tooltip
                    content={order.getTimestamp()}
                    side="bottom"
                  >
                    <span className="text-sm text-white/60">
                    {formatCreatedDate(new Date(order.openTime).getTime())}
                    </span>
                  </Tooltip>
                </div>
                <div className="flex basis-1/6 items-center justify-end space-x-2 px-3">
                  <button
                    onClick={() => onClose(undefined, order)}
                    className="rounded-lg bg-red-500/10 px-3 py-1 text-xs font-medium text-red-500 hover:bg-red-500/20 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Pagination */}
        <div className="border-t border-white/5 bg-[#0F1318] px-4 py-3 flex items-center justify-between">
          <div className="text-xs text-white/50">
            {desktopStartIndex + 1} - {Math.min((desktopPage) * desktopItemsPerPage, orders.length)} of {orders.length}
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
                      <span key={`ellipsis-${page}`} className="px-2 text-gray-400">
                        ...
                      </span>
                    );
                  }
                  
                  return (
                    <button
                      key={page}
                      onClick={() => setDesktopPage(page)}
                      className={`min-w-[2rem] px-2 py-1 rounded-md text-xs font-medium
                        ${desktopPage === page 
                          ? 'bg-orange-500/20 text-orange-400' 
                          : 'text-gray-400 hover:bg-[#232D38]'
                        }`}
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
      <div className="flex h-full w-full flex-col 2xl:hidden">
        {/* Mobile Header with Navigation */}
        <div className="sticky top-0 z-10 bg-[#0F1318] border-b border-white/5">
          <div className="flex items-center justify-between p-3">
            <div className="text-xs text-white/50">
              Order {mobilePage} of {mobileTotalPages}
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

        {/* Single Order View */}
        <div className="p-2">
          {mobileVisibleOrders.map((order, index) => (
            <MobileOrderView
              key={`${order.owner.toString()}-${order.eventType}-${order.openTime}-${index}`}
              order={order}
              onClose={onClose}
              triggerPrice={order.getTriggerPrice()}
              collateralUsd={order.getCollateralUsdDelta()}
              sizeUsd={order.getSizeUsdDelta()}
              leverage={order.getLeverage()}
              editOrder={editOrder}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrdersTable; 