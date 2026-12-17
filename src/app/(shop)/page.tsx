import type { Metadata } from 'next';

import { AboutSection } from '@/components/shop/home/about-section';
import { CategoriesSection } from '@/components/shop/home/categories-section';
import { HeroSection } from '@/components/shop/home/hero-section';
import { InstagramSection } from '@/components/shop/home/instagram-section';
import { NewArrivalsSection } from '@/components/shop/home/new-arrivals-section';
import { ReviewsSection } from '@/components/shop/home/reviews-section';
import { getServices } from '@/server/container';

// заголовок и описание — из корневого layout; здесь только канонический адрес
export const metadata: Metadata = { alternates: { canonical: '/' } };

const HOME_CATEGORIES = 4;
const HOME_NEW_ARRIVALS = 4;
const HOME_REVIEWS = 6;

/** Главная (TECH.md §4.2): шесть секций по макетам desktop/01-home и mobile/01-home-overview. */
export default function HomePage() {
  const services = getServices();
  const categories = services.categories.listActive().slice(0, HOME_CATEGORIES);
  const newArrivals = services.products.listNewArrivals(HOME_NEW_ARRIVALS);
  const reviews = services.reviews.listStoreReviews(HOME_REVIEWS);

  return (
    <div className="flex flex-col gap-section lg:gap-section-lg">
      <HeroSection />
      <CategoriesSection categories={categories} />
      <NewArrivalsSection products={newArrivals} />
      <AboutSection />
      <ReviewsSection reviews={reviews} />
      <InstagramSection />
    </div>
  );
}
