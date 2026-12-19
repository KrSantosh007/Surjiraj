import serverless from 'serverless-http';
import { createApp } from '../../server.ts';

type ServerlessHandler = ReturnType<typeof serverless>;

let cachedHandler: ServerlessHandler | null = null;

async function getHandler(): Promise<ServerlessHandler> {
  if (!cachedHandler) {
    const app = await createApp({
      enableVite: false,
      serveStatic: false,
    });
    cachedHandler = serverless(app, {
      basePath: '/.netlify/functions/api',
      binary: ['image/*', 'application/octet-stream'],
    });
  }
  return cachedHandler;
}

export const handler = async (
  event: Record<string, unknown>,
  context: Record<string, unknown>
) => {
  const fn = await getHandler();
  return fn(event, context);
};
