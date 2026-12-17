import 'server-only';

import type { Database } from 'better-sqlite3';

import { getEnv, type Env } from '@/server/config/env';
import type { IActorProvider } from '@/server/core/actor';
import { SystemClock, type IClock } from '@/server/core/clock';
import { CryptoCodeGenerator, type ICodeGenerator } from '@/server/core/crypto';
import { ConsoleLogger, type ILogger } from '@/server/core/logger';
import { InMemoryRateLimiter, type IRateLimiter } from '@/server/core/rate-limiter';
import { SqliteUnitOfWork, type IUnitOfWork } from '@/server/core/unit-of-work';
import { getDatabase } from '@/server/db/connection';
import { AdminOverviewService } from '@/server/modules/admin/admin-overview.service';
import { AuthService } from '@/server/modules/auth/auth.service';
import { Argon2PasswordHasher, type IPasswordHasher } from '@/server/modules/auth/password-hasher';
import { SessionActorProvider } from '@/server/modules/auth/session-actor.provider';
import { readSessionToken } from '@/server/modules/auth/session-cookie';
import {
  SessionRepository,
  type ISessionRepository,
} from '@/server/modules/auth/session.repository';
import { SessionService } from '@/server/modules/auth/session.service';
import { UserRepository, type IUserRepository } from '@/server/modules/auth/user.repository';
import {
  VerificationCodeRepository,
  type IVerificationCodeRepository,
} from '@/server/modules/auth/verification-code.repository';
import { VerificationCodeService } from '@/server/modules/auth/verification-code.service';
import { CartService } from '@/server/modules/cart/cart.service';
import { CatalogLineReader } from '@/server/modules/cart/catalog-line.reader';
import {
  AdminCategoryService,
  AdminCollectionService,
} from '@/server/modules/catalog/admin-catalog-entities.service';
import { AdminProductService } from '@/server/modules/catalog/admin-product.service';
import {
  CategoryRepository,
  type ICategoryRepository,
} from '@/server/modules/catalog/category.repository';
import { CategoryService } from '@/server/modules/catalog/category.service';
import {
  CollectionRepository,
  type ICollectionRepository,
} from '@/server/modules/catalog/collection.repository';
import { CollectionService } from '@/server/modules/catalog/collection.service';
import { MetalRepository, type IMetalRepository } from '@/server/modules/catalog/metal.repository';
import {
  ProductImageRepository,
  type IProductImageRepository,
} from '@/server/modules/catalog/product-image.repository';
import {
  ProductVariantRepository,
  type IProductVariantRepository,
} from '@/server/modules/catalog/product-variant.repository';
import {
  ProductRepository,
  type IProductRepository,
} from '@/server/modules/catalog/product.repository';
import { ProductService } from '@/server/modules/catalog/product.service';
import {
  FavoriteRepository,
  type IFavoriteRepository,
} from '@/server/modules/favorites/favorite.repository';
import { FavoriteService } from '@/server/modules/favorites/favorite.service';
import { MailService } from '@/server/modules/mail/mail.service';
import {
  LocalFileStorage,
  UPLOADS_DIR,
  type IFileStorage,
} from '@/server/modules/media/file.storage';
import { SharpImageProcessor, type IImageProcessor } from '@/server/modules/media/image.processor';
import { MediaService } from '@/server/modules/media/media.service';
import type { IMailTransport } from '@/server/modules/mail/mail.transport';
import { ConsoleMailTransport } from '@/server/modules/mail/transports/console.transport';
import { SmtpMailTransport } from '@/server/modules/mail/transports/smtp.transport';
import { AdminOrderService } from '@/server/modules/orders/admin-order.service';
import { OrderNumberGenerator } from '@/server/modules/orders/order-number.generator';
import { OrderStatusMachine } from '@/server/modules/orders/order-status.machine';
import { OrderRepository, type IOrderRepository } from '@/server/modules/orders/order.repository';
import { OrderService } from '@/server/modules/orders/order.service';
import {
  ReviewRepository,
  type IReviewRepository,
} from '@/server/modules/reviews/review.repository';
import { ReviewService } from '@/server/modules/reviews/review.service';
import { AdminUserService } from '@/server/modules/users/admin-user.service';

export type Repositories = {
  metals: IMetalRepository;
  categories: ICategoryRepository;
  collections: ICollectionRepository;
  products: IProductRepository;
  productImages: IProductImageRepository;
  productVariants: IProductVariantRepository;
  reviews: IReviewRepository;
  users: IUserRepository;
  sessions: ISessionRepository;
  verificationCodes: IVerificationCodeRepository;
  favorites: IFavoriteRepository;
  orders: IOrderRepository;
};

export type CatalogServices = {
  products: ProductService;
  cart: CartService;
  categories: CategoryService;
  collections: CollectionService;
  reviews: ReviewService;
};

export type AuthServices = {
  auth: AuthService;
  sessions: SessionService;
  favorites: FavoriteService;
};

export type OrderServices = {
  orders: OrderService;
};

export type AdminServices = {
  media: MediaService;
  adminProducts: AdminProductService;
  adminCategories: AdminCategoryService;
  adminCollections: AdminCollectionService;
  adminOverview: AdminOverviewService;
  adminOrders: AdminOrderService;
  adminUsers: AdminUserService;
};

/** Сервисы — единственное, что видит UI (RSC читают данные через getServices). */
export type Services = CatalogServices & AuthServices & OrderServices & AdminServices;

/** Инфраструктура сервисов аутентификации и заказов; в тестах — фейки (часы, почта, хэшер, коды). */
export type AuthDeps = {
  clock: IClock;
  hasher: IPasswordHasher;
  codeGenerator: ICodeGenerator;
  mailTransport: IMailTransport;
  limiter: IRateLimiter;
  uow: IUnitOfWork;
  logger: ILogger;
  sessionTtlDays: number;
};

/**
 * Composition root (TECH.md §5.3.4). Репозитории — для сервисов и скриптов;
 * UI получает данные только через сервисы и server actions.
 */
export type Container = {
  logger: ILogger;
  uow: IUnitOfWork;
  actors: IActorProvider;
  repositories: Repositories;
  services: Services;
};

export function createRepositories(db: Database): Repositories {
  return {
    metals: new MetalRepository(db),
    categories: new CategoryRepository(db),
    collections: new CollectionRepository(db),
    products: new ProductRepository(db),
    productImages: new ProductImageRepository(db),
    productVariants: new ProductVariantRepository(db),
    reviews: new ReviewRepository(db),
    users: new UserRepository(db),
    sessions: new SessionRepository(db),
    verificationCodes: new VerificationCodeRepository(db),
    favorites: new FavoriteRepository(db),
    orders: new OrderRepository(db),
  };
}

/** Сверка позиций корзины с каталогом — для актуализации корзины и создания заказа. */
function createCatalogLineReader(repos: Repositories): CatalogLineReader {
  return new CatalogLineReader(
    repos.products,
    repos.productVariants,
    repos.productImages,
    repos.categories,
  );
}

export function createCatalogServices(repos: Repositories): CatalogServices {
  return {
    products: new ProductService(
      repos.products,
      repos.productImages,
      repos.productVariants,
      repos.categories,
      repos.collections,
      repos.metals,
    ),
    cart: new CartService(createCatalogLineReader(repos)),
    categories: new CategoryService(repos.categories),
    collections: new CollectionService(repos.collections, repos.products, repos.productImages),
    reviews: new ReviewService(repos.reviews),
  };
}

export function createAuthServices(repos: Repositories, deps: AuthDeps): AuthServices {
  const codes = new VerificationCodeService(
    repos.verificationCodes,
    deps.codeGenerator,
    new MailService(deps.mailTransport),
    deps.clock,
    deps.limiter,
    deps.uow,
    deps.logger,
  );
  return {
    auth: new AuthService(
      repos.users,
      repos.sessions,
      codes,
      deps.hasher,
      deps.clock,
      deps.limiter,
      deps.uow,
      deps.logger,
    ),
    sessions: new SessionService(repos.sessions, repos.users, deps.clock, deps.sessionTtlDays),
    favorites: new FavoriteService(repos.favorites, repos.products, deps.uow),
  };
}

export type OrderDeps = Pick<AuthDeps, 'clock' | 'mailTransport' | 'limiter' | 'uow' | 'logger'>;

export function createOrderServices(repos: Repositories, deps: OrderDeps): OrderServices {
  return {
    orders: new OrderService({
      orders: repos.orders,
      lines: createCatalogLineReader(repos),
      products: repos.products,
      variants: repos.productVariants,
      numbers: new OrderNumberGenerator(repos.orders),
      mail: new MailService(deps.mailTransport),
      uow: deps.uow,
      clock: deps.clock,
      limiter: deps.limiter,
      logger: deps.logger,
    }),
  };
}

/** Файлы, обработка фото и почта; в тестах — хранилище в памяти, фейковые процессор и почта. */
export type AdminDeps = Pick<AuthDeps, 'clock' | 'uow' | 'logger' | 'mailTransport'> & {
  storage: IFileStorage;
  imageProcessor: IImageProcessor;
};

export function createAdminServices(repos: Repositories, deps: AdminDeps): AdminServices {
  const media = new MediaService(deps.storage, deps.imageProcessor, deps.clock, deps.logger);
  return {
    media,
    adminProducts: new AdminProductService({
      products: repos.products,
      variants: repos.productVariants,
      images: repos.productImages,
      categories: repos.categories,
      collections: repos.collections,
      metals: repos.metals,
      orders: repos.orders,
      media,
      uow: deps.uow,
      logger: deps.logger,
    }),
    adminCategories: new AdminCategoryService({
      categories: repos.categories,
      products: repos.products,
      media,
      uow: deps.uow,
      logger: deps.logger,
    }),
    adminCollections: new AdminCollectionService({
      collections: repos.collections,
      products: repos.products,
      uow: deps.uow,
    }),
    adminOverview: new AdminOverviewService(repos.products, repos.orders, repos.users),
    adminOrders: new AdminOrderService({
      orders: repos.orders,
      variants: repos.productVariants,
      machine: new OrderStatusMachine(),
      mail: new MailService(deps.mailTransport),
      uow: deps.uow,
      clock: deps.clock,
      logger: deps.logger,
    }),
    adminUsers: new AdminUserService({
      users: repos.users,
      sessions: repos.sessions,
      orders: repos.orders,
      uow: deps.uow,
    }),
  };
}

/** Транспорт писем по MAIL_TRANSPORT: в dev — консоль, иначе SMTP mail.ru (TECH.md §4.8.6). */
export function createMailTransport(env: Env): IMailTransport {
  if (env.MAIL_TRANSPORT === 'smtp' && env.SMTP_USER && env.SMTP_PASSWORD && env.MAIL_FROM) {
    return new SmtpMailTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      user: env.SMTP_USER,
      password: env.SMTP_PASSWORD,
      from: env.MAIL_FROM,
    });
  }
  return new ConsoleMailTransport(env.MAIL_FROM ?? 'LIORA <noreply@liora.local>');
}

export type ContainerOptions = Partial<AuthDeps> &
  Partial<Pick<AdminDeps, 'storage' | 'imageProcessor'>> & {
    /** Чтение токена сессии; по умолчанию — из cookie запроса Next */
    readSessionToken?: () => Promise<string | null>;
  };

export function createContainer(db: Database, options: ContainerOptions = {}): Container {
  const logger = options.logger ?? new ConsoleLogger();
  const uow = options.uow ?? new SqliteUnitOfWork(db);
  const clock = options.clock ?? new SystemClock();
  const repositories = createRepositories(db);
  const deps: AuthDeps = {
    clock,
    logger,
    uow,
    hasher: options.hasher ?? new Argon2PasswordHasher(),
    codeGenerator: options.codeGenerator ?? new CryptoCodeGenerator(),
    mailTransport: options.mailTransport ?? new ConsoleMailTransport('LIORA <noreply@liora.local>'),
    // один лимитер на приложение: ключи входа, писем и заказов не пересекаются
    limiter: options.limiter ?? new InMemoryRateLimiter(clock),
    sessionTtlDays: options.sessionTtlDays ?? 30,
  };
  const authServices = createAuthServices(repositories, deps);
  return {
    logger,
    uow,
    actors: new SessionActorProvider(
      options.readSessionToken ?? readSessionToken,
      authServices.sessions,
    ),
    repositories,
    services: {
      ...createCatalogServices(repositories),
      ...authServices,
      ...createOrderServices(repositories, deps),
      ...createAdminServices(repositories, {
        clock,
        uow,
        logger,
        mailTransport: deps.mailTransport,
        storage: options.storage ?? new LocalFileStorage(UPLOADS_DIR),
        imageProcessor: options.imageProcessor ?? new SharpImageProcessor(),
      }),
    },
  };
}

const globalForContainer = globalThis as typeof globalThis & { lioraContainer?: Container };

/** Контейнер приложения; создаётся при первом обращении, а не при импорте (сборка не трогает БД). */
export function getContainer(): Container {
  if (!globalForContainer.lioraContainer) {
    const env = getEnv();
    globalForContainer.lioraContainer = createContainer(getDatabase(), {
      mailTransport: createMailTransport(env),
      sessionTtlDays: env.SESSION_TTL_DAYS,
    });
  }
  return globalForContainer.lioraContainer;
}

/** Точка доступа UI к данным: только сервисы, без репозиториев. */
export function getServices(): Services {
  return getContainer().services;
}
