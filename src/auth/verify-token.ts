
import { timingSafeEqual } from "node:crypto";
import type { Request, Response, NextFunction } from "express";

export function verifyBearerToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const expectedToken = process.env.MCP_BEARER_TOKEN;
  const authorization = req.headers.authorization;

  if (!expectedToken) {
    res.status(503).json({
      error: "MCP authentication is not configured."
    });
    return;
  }

  if (!authorization?.startsWith("Bearer ")) {
    res.status(401).json({
      error: "Bearer token required."
    });
    return;
  }

  const suppliedToken = authorization.slice(7);

  const expected = Buffer.from(expectedToken);
  const supplied = Buffer.from(suppliedToken);

  if (
    expected.length !== supplied.length ||
    !timingSafeEqual(expected, supplied)
  ) {
    res.status(401).json({
      error: "Invalid authentication token."
    });
    return;
  }

  next();
}
