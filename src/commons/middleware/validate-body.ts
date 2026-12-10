import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";
import { HttpStatus } from "../constants.ts";
import { toIssueList } from "../utils/validation-issues.ts";

export function validateBody(schema: ZodType): RequestHandler {
  return (request: Request, response: Response, next: NextFunction) => {
    const parsed = schema.safeParse(request.body);

    if (!parsed.success) {
      response.status(HttpStatus.BAD_REQUEST).json({
        error: "Invalid request body",
        issues: toIssueList(parsed.error),
      });
      return;
    }

    request.body = parsed.data;
    next();
  };
}
