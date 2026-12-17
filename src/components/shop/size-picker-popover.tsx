'use client';

import { useId, type RefObject } from 'react';

import { SizeSelector } from '@/components/shop/product/size-selector';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';
import type { LazyPanelProps } from '@/hooks/use-lazy-panel';
import type { ProductSizeDto } from '@/shared/dto/catalog.dto';

type SizePickerPopoverProps = LazyPanelProps & {
  /** Кнопка «сумка» карточки: к ней привязан Popover */
  anchorRef: RefObject<HTMLButtonElement | null>;
  sizes: ProductSizeDto[];
  onSelect: (variant: ProductSizeDto) => void;
};

/** Мини-выбор размера карточки в сетке (TECH.md §4.3.3) — отдельный чанк вместе с Popover. */
export function SizePickerPopover({
  anchorRef,
  sizes,
  onSelect,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: SizePickerPopoverProps) {
  const titleId = useId();

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverAnchor virtualRef={anchorRef} />
      <PopoverContent
        align="end"
        onCloseAutoFocus={onCloseAutoFocus}
        // клик по самой кнопке переключает Popover в ней; здесь он не должен считаться «снаружи»
        onInteractOutside={(event) => {
          if (event.target instanceof Node && anchorRef.current?.contains(event.target)) {
            event.preventDefault();
          }
        }}
        className="w-auto max-w-80 gap-3 rounded-field border border-border p-4 shadow-dropdown ring-0"
      >
        <p id={titleId} className="text-caption">
          Выберите размер
        </p>
        <SizeSelector aria-labelledby={titleId} sizes={sizes} size="sm" onSelect={onSelect} />
      </PopoverContent>
    </Popover>
  );
}
