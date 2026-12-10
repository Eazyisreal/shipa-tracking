import type { ZodError } from "zod";
import type { ValidationIssue } from "../types.ts";

export function toIssueList(error: ZodError): ValidationIssue[] {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
}
