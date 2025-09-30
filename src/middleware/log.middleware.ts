import { Request, Response, NextFunction } from "express";

export function logMiddleware(req: Request, res: Response, next: NextFunction) {
  const now = new Date().toISOString();
  console.log(`\x1b[32m[${now}] ${req.method} ${req.originalUrl}\x1b[0m`);

  next();
}
