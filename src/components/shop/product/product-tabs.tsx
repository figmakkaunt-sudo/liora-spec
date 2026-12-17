'use client';

import type { ReactNode } from 'react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

export type ProductTabSection = { id: string; title: string; content: ReactNode };

/** Шесть разделов карточки: desktop — вкладки, mobile — аккордеон (TECH.md §4.4). */
export function ProductTabs({
  sections,
  className,
}: {
  sections: readonly ProductTabSection[];
  className?: string;
}) {
  const first = sections[0]?.id;

  return (
    <section aria-labelledby="product-details-title" className={className}>
      {/* разделы аккордеона на mobile — h3; общий h2 держит порядок заголовков после h1 */}
      <h2 id="product-details-title" className="sr-only">
        Подробнее о товаре
      </h2>
      <Tabs defaultValue={first} className="hidden lg:flex">
        <TabsList
          variant="line"
          className="h-auto w-full justify-start gap-10 rounded-none border-b border-border-subtle p-0"
        >
          {sections.map((section) => (
            <TabsTrigger
              key={section.id}
              value={section.id}
              className="flex-none rounded-none px-0 pb-3 font-display text-body-lg font-medium text-text-muted after:bg-accent data-active:text-text"
            >
              {section.title}
            </TabsTrigger>
          ))}
        </TabsList>
        {sections.map((section) => (
          <TabsContent key={section.id} value={section.id} className="max-w-3xl pt-6 text-body-lg">
            {section.content}
          </TabsContent>
        ))}
      </Tabs>

      <Accordion type="single" collapsible defaultValue={first} className="lg:hidden">
        {sections.map((section, index) => (
          <AccordionItem
            key={section.id}
            value={section.id}
            className={cn('border-border-subtle', index === 0 && 'border-t')}
          >
            <AccordionTrigger className="py-4 font-display text-body-lg font-medium hover:no-underline">
              {section.title}
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-body">{section.content}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
