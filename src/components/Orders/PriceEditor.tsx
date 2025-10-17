import { FC, useState } from 'react';
import { OrderAccount } from '@/lib/OrderAccount';
import { formatNumber } from '@/utils/formatters';

interface PriceEditorProps {
  order: OrderAccount;
  initialPrice: number;
  onEdit: (position?: undefined, order?: OrderAccount, price?: number) => Promise<void>;
}

export const PriceEditor: FC<PriceEditorProps> = ({ order, initialPrice, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editPrice, setEditPrice] = useState(initialPrice.toString());

  return (
    <div className="flex items-center space-x-2">
      {isEditing ? (
        <>
          <input
            type="text"
            value={editPrice}
            onChange={(e) => {
              const rawValue = e.target.value.replace(/[^0-9.]/g, '');
              setEditPrice(rawValue);
            }}
            className="w-24 bg-[#0A0F14] rounded px-2 py-1 text-sm text-white outline-none"
          />
          <div className="flex items-center space-x-1">
            <button
              onClick={() => {
                setIsEditing(false);
                setEditPrice(initialPrice.toString());
              }}
              className="text-xs font-medium text-white/40 hover:text-white/60"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                const newPrice = parseFloat(editPrice);
                onEdit(undefined, order, newPrice);
                setIsEditing(false);
              }}
              className="text-xs font-medium text-orange-500 hover:text-orange-400"
            >
              Save
            </button>
          </div>
        </>
      ) : (
        <>
          <span className="text-sm text-white">
            ${formatNumber(initialPrice)}
          </span>
          <button
            onClick={() => setIsEditing(true)}
            className="text-xs font-medium text-orange-500 hover:text-orange-400"
          >
            Edit
          </button>
        </>
      )}
    </div>
  );
}; 