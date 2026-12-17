'use client';

import { useId, useState, type ReactNode } from 'react';

import { OvalButton } from '@/components/common/oval-button';
import { ScriptHeading } from '@/components/common/script-heading';
import { FilterCheckboxes } from '@/components/shop/catalog/filter-checkboxes';
import { PriceRangeFilter } from '@/components/shop/catalog/price-range-filter';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { toggleValue, useCatalogNavigation } from '@/hooks/use-catalog-navigation';
import type { LazyPanelProps } from '@/hooks/use-lazy-panel';
import { CATALOG_SORTS, type MetalCode } from '@/shared/constants/catalog';
import { MOBILE_SORT_LABELS } from '@/shared/constants/labels';
import type { CatalogFacetsDto } from '@/shared/dto/catalog.dto';
import type { CatalogQuery } from '@/shared/utils/catalog-query';

export type FilterSheetProps = {
  facets: CatalogFacetsDto;
  query: CatalogQuery;
  basePath: string;
};

/**
 * Полноэкранная панель «Фильтр» (mobile, TECH.md §4.3.2) — отдельный чанк: выбор копится
 * в черновике и применяется кнопкой «Подобрать».
 */
export function FilterSheetPanel({
  facets,
  query,
  basePath,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: FilterSheetProps & LazyPanelProps) {
  const [draft, setDraft] = useState(query);
  const [wasOpen, setWasOpen] = useState(open);
  const { apply } = useCatalogNavigation(basePath, query);
  const sortId = useId();

  // каждое открытие начинается с применённых фильтров, а не с брошенного черновика
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(query);
  }

  const patch = (changes: Partial<CatalogQuery>) => {
    setDraft((current) => ({ ...current, ...changes }));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-sm"
      >
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle asChild>
            <ScriptHeading as="h2" size="title">
              Фильтр
            </ScriptHeading>
          </SheetTitle>
          <SheetDescription className="sr-only">Сортировка и фильтры каталога</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5">
          <Accordion type="multiple" defaultValue={expandedSections(query)}>
            <SheetSection value="sort" title={`Сортировка: ${MOBILE_SORT_LABELS[draft.sort]}`}>
              <RadioGroup
                value={draft.sort}
                onValueChange={(value) => {
                  const sort = CATALOG_SORTS.find((item) => item === value);
                  if (sort) patch({ sort });
                }}
                aria-label="Сортировка"
              >
                {CATALOG_SORTS.map((sort) => (
                  <label
                    key={sort}
                    htmlFor={`${sortId}-${sort}`}
                    className="flex cursor-pointer items-center gap-3"
                  >
                    <RadioGroupItem
                      id={`${sortId}-${sort}`}
                      value={sort}
                      className="size-4.5 border-text-muted *:data-[slot=radio-group-indicator]:hidden data-checked:border-accent data-checked:bg-accent"
                    />
                    {MOBILE_SORT_LABELS[sort]}
                  </label>
                ))}
              </RadioGroup>
            </SheetSection>

            {facets.collections.length > 0 && (
              <SheetSection value="collection" title="Коллекция">
                <FilterCheckboxes
                  legend="Коллекция"
                  options={facets.collections.map((item) => ({
                    value: item.slug,
                    label: item.name,
                  }))}
                  selected={draft.collection}
                  onToggle={(slug) => {
                    patch({ collection: toggleValue(draft.collection, slug) });
                  }}
                />
              </SheetSection>
            )}

            {facets.priceRange && (
              <SheetSection value="price" title="Цена">
                <PriceRangeFilter
                  key={`${String(draft.priceMin)}-${String(draft.priceMax)}`}
                  range={facets.priceRange}
                  value={draft}
                  onCommit={patch}
                />
              </SheetSection>
            )}

            {facets.sizes.length > 0 && (
              <SheetSection value="size" title={facets.sizeTitle}>
                <FilterCheckboxes
                  legend={facets.sizeTitle}
                  columns={3}
                  options={facets.sizes}
                  selected={draft.size}
                  onToggle={(size) => {
                    patch({ size: toggleValue(draft.size, size) });
                  }}
                />
              </SheetSection>
            )}

            {facets.metals.length > 0 && (
              <SheetSection value="metal" title="Металл">
                <FilterCheckboxes<MetalCode>
                  legend="Металл"
                  options={facets.metals.map((metal) => ({ value: metal.code, label: metal.name }))}
                  selected={draft.metal}
                  onToggle={(metal) => {
                    patch({ metal: toggleValue(draft.metal, metal) });
                  }}
                />
              </SheetSection>
            )}
          </Accordion>
        </div>

        <SheetFooter className="items-center py-8">
          <OvalButton
            onClick={() => {
              apply({ ...draft, page: 1 });
              onOpenChange(false);
            }}
          >
            Подобрать
          </OvalButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

/** Сортировка и разделы с уже применёнными фильтрами открыты сразу. */
function expandedSections(query: CatalogQuery): string[] {
  return [
    'sort',
    ...(query.collection.length > 0 ? ['collection'] : []),
    ...(query.priceMin !== undefined || query.priceMax !== undefined ? ['price'] : []),
    ...(query.size.length > 0 ? ['size'] : []),
    ...(query.metal.length > 0 ? ['metal'] : []),
  ];
}

function SheetSection({
  value,
  title,
  children,
}: {
  value: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <AccordionItem value={value} className="border-border-subtle">
      <AccordionTrigger className="py-4 text-body font-normal hover:no-underline">
        {title}
      </AccordionTrigger>
      <AccordionContent className="pb-5">{children}</AccordionContent>
    </AccordionItem>
  );
}
