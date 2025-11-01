declare module 'hpp' {
  import type { RequestHandler } from 'express';
  const hpp: (options?: Record<string, unknown>) => RequestHandler;
  export default hpp;
}
