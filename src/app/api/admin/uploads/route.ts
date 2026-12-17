import { handleAdminUpload } from '@/server/uploads';

/** Загрузка фото админки (TECH.md §5.3.8): проверки доступа и формата — в handleAdminUpload. */
export function POST(request: Request): Promise<Response> {
  return handleAdminUpload(request);
}
