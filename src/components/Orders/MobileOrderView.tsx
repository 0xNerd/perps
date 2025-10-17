import { FC, useState, useMemo } from 'react';
import { OrderAccount } from '@/lib/OrderAccount';
import { Side } from '@/lib/types';
import { getSymbol, getTokenIcon } from '@/lib/Token';
import { formatNumber, formatNumberCommas } from '@/utils/formatters';
import { EventTypes } from '@/lib/types';
import { Tooltip } from '@/components/common/tooltip';
import { MIN_PRICE_MULTIPLIER, BUFFER_PERCENTAGE } from '@/utils/constants';
interface MobileOrderViewProps {
  order: OrderAccount;
  onClose: (position?: undefined, order?: OrderAccount) => Promise<void>;
  triggerPrice: number;
  collateralUsd: number;
  sizeUsd: number;
  leverage: number;
  editOrder: (position?: undefined, order?: OrderAccount, price?: number) => Promise<void>;
}

export const MobileOrderView: FC<MobileOrderViewProps> = ({ order, onClose, triggerPrice, collateralUsd, sizeUsd, leverage, editOrder }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editPrice, setEditPrice] = useState(triggerPrice.toString());

  const priceValidation = useMemo(() => {
    if (!order.eventType) return null;
    
    const currentPrice = order.getTriggerPrice();
    const newPrice = parseFloat(editPrice);
    const entryPrice = order.position?.price ? order.position.price / 1e6 : currentPrice;
    
    if (!newPrice || !currentPrice) return null;

    switch (order.eventType) {
      case EventTypes.Limit: {
        const minPrice = currentPrice * MIN_PRICE_MULTIPLIER;
        const maxPrice = currentPrice * (2 - MIN_PRICE_MULTIPLIER);
        const bufferPrice = currentPrice * (1 + (order.side === Side.Long ? -BUFFER_PERCENTAGE : BUFFER_PERCENTAGE));

        if (order.side === Side.Long) {
          if (newPrice >= currentPrice) {
            return { isValid: false, message: `Max price: $${formatNumberCommas(currentPrice)}` };
          }
          if (newPrice >= bufferPrice) {
            return { isValid: false, message: `Price must be below $${formatNumberCommas(bufferPrice)}` };
          }
          if (newPrice < minPrice) {
            return { isValid: false, message: `Min price: $${formatNumberCommas(minPrice)}` };
          }
        } else {
          if (newPrice <= currentPrice) {
            return { isValid: false, message: `Min price: $${formatNumberCommas(currentPrice)}` };
          }
          if (newPrice <= bufferPrice) {
            return { isValid: false, message: `Price must be above $${formatNumberCommas(bufferPrice)}` };
          }
          if (newPrice > maxPrice) {
            return { isValid: false, message: `Max price: $${formatNumberCommas(maxPrice)}` };
          }
        }
        break;
      }
      
      case EventTypes.TakeProfit: {
        const BUFFER_PERCENTAGE = 0.001; // 0.1% buffer
        const minTpPrice = order.side === Side.Long ? currentPrice * (1 + BUFFER_PERCENTAGE) : 0;
        const maxTpPrice = order.side === Side.Short ? currentPrice * (1 - BUFFER_PERCENTAGE) : Infinity;

        if (order.side === Side.Long && newPrice <= minTpPrice) {
          return { isValid: false, message: `Take profit must be above $${formatNumberCommas(minTpPrice)}` };
        }
        if (order.side === Side.Short && newPrice >= maxTpPrice) {
          return { isValid: false, message: `Take profit must be below $${formatNumberCommas(maxTpPrice)}` };
        }
        break;
      }
      
      case EventTypes.StopLoss: {
        if (order.side === Side.Long && newPrice >= entryPrice) {
          return { isValid: false, message: `Stop loss must be below entry price $${formatNumberCommas(entryPrice)}` };
        }
        if (order.side === Side.Short && newPrice <= entryPrice) {
          return { isValid: false, message: `Stop loss must be above entry price $${formatNumberCommas(entryPrice)}` };
        }
        break;
      }
    }

    return { isValid: true, message: '' };
  }, [editPrice, order]);

  const tokenIcon = order.token ? getTokenIcon(order.token) : null;
  const tokenSymbol = order.token ? getSymbol(order.token) : 'Unknown';

  const getOrderTypeDetails = () => {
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

  const orderTypeDetails = getOrderTypeDetails();

  return (
    <div className="space-y-3">
      {/* Header - Token, Side, Type */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 bg-[#0A0F14] rounded-lg flex items-center justify-center">
            {tokenIcon}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-white">{tokenSymbol}</span>
            <span className="text-[10px] text-white/40">
              Created {order.getTimestamp()}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className={`px-2 py-1 rounded-md text-xs font-medium ${
            order.side === Side.Long ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
          }`}>
            {order.side} {leverage}x
          </div>
          {orderTypeDetails && (
            <div className={`px-2 py-1 rounded-md text-xs font-medium ${orderTypeDetails.color}`}>
              <div className="flex items-center gap-1">
                {orderTypeDetails.icon}
                {orderTypeDetails.label}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Grid */}
      <div className="grid grid-cols-2 gap-2">
        {/* Price Section */}
        <div className="bg-[#0A0F14] rounded-lg p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white/50">Trigger Price</span>
            {!isEditing && (
              <button onClick={() => setIsEditing(true)} 
                className="text-xs font-medium text-orange-500 hover:text-orange-400">
                Edit
              </button>
            )}
          </div>
          {isEditing ? (
            <div className="space-y-2">
              <input
                type="text"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value.replace(/[^0-9.]/g, ''))}
                className={`w-full bg-transparent text-sm font-medium outline-none ${
                  !priceValidation?.isValid ? 'text-red-400' : 'text-white'
                }`}
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditPrice(triggerPrice.toString());
                  }}
                  className="text-xs font-medium text-white/40 hover:text-white/60"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (priceValidation?.isValid) {
                      editOrder(undefined, order, parseFloat(editPrice));
                      setIsEditing(false);
                    }
                  }}
                  className="text-xs font-medium text-orange-500 hover:text-orange-400"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <span className="text-sm font-medium text-white">
              ${formatNumber(triggerPrice)}
            </span>
          )}
        </div>

        {/* Size Section */}
        <div className="bg-[#0A0F14] rounded-lg p-2.5">
          <span className="text-xs text-white/50 block mb-1">Size</span>
          <span className="text-sm font-medium text-white">
            ${formatNumber(sizeUsd)}
          </span>
        </div>

        {/* Collateral Section */}
        <div className="bg-[#0A0F14] rounded-lg p-2.5">
          <span className="text-xs text-white/50 block mb-1">Collateral</span>
          <span className="text-sm font-medium text-white">
            ${formatNumber(collateralUsd)}
          </span>
        </div>

        {/* Position Link */}
        <div className="bg-[#0A0F14] rounded-lg p-2.5">
          <span className="text-xs text-white/50 block mb-1">Position</span>
          <span className="text-sm font-medium">
            {order.hasLinkedPosition() ? (
              <span className="text-blue-400">Linked</span>
            ) : (
              <span className="text-white/40">New Position</span>
            )}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end">
        <button
          onClick={() => onClose(undefined, order)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-500 bg-red-500/10 hover:bg-red-500/20"
        >
          Cancel Order
        </button>
      </div>

      {/* Validation Message */}
      {isEditing && !priceValidation?.isValid && (
        <div className="text-xs text-red-400 mt-1">
          {priceValidation?.message}
        </div>
      )}
    </div>
  );
}; 