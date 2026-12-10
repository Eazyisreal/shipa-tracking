import type { NextFunction, Request, Response } from "express";
import { HttpStatus } from "../constants.ts";

export function errorHandler(error: unknown, _request: Request, response: Response, _next: NextFunction): void {
  console.error(error);
  response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: "Something went wrong" });
}
