import { FC, ReactNode } from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  open?: boolean;
}

export const Tooltip: FC<TooltipProps> = ({ content, children, side = 'top', open }) => {
  return (
    <TooltipPrimitive.Provider>
      <TooltipPrimitive.Root open={open}>
        <TooltipPrimitive.Trigger asChild>
          {children}
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            sideOffset={5}
            className="z-50 rounded-lg bg-[#1C2630] px-3 py-2 text-xs text-white shadow-lg border border-red-500/50 shadow-red-500/20"
          >
            {content}
            <TooltipPrimitive.Arrow className="fill-[#1C2630] stroke-red-500/50" width={12} height={6} />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
};