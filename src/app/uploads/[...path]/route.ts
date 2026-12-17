import { serveUpload } from '@/server/uploads';

/** Фото, загруженные после сборки: production-Next не отдаёт их из public/ сам. */
export async function GET(_request: Request, context: RouteContext<'/uploads/[...path]'>) {
  const { path } = await context.params;
  return serveUpload(path);
}
