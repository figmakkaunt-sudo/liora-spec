import { CatalogBannerSection } from '@/components/shop/catalog/catalog-banner';

/** Баннер новинок — до границы Suspense из loading.tsx, как в каталоге. */
export default function NewArrivalsLayout({ children }: LayoutProps<'/new'>) {
  return (
    <>
      <CatalogBannerSection />
      {children}
    </>
  );
}
