import { cache } from 'react';

import { getServices } from '@/server/container';

/** Товар для layout, generateMetadata и страницы — один запрос на рендер (React.cache). */
export const loadProductPage = cache((slug: string) => getServices().products.getProductPage(slug));
