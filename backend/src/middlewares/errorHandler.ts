import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import { env } from "../config/env";
import pc from "picocolors";

interface MongoDuplicateKeyError extends Error {
  code: number;
  keyValue?: Record<string, unknown>;
}
interface MongooseCastError extends Error {
  name: "CastError";
  path?: string;
  value?: unknown;
}

const isMongoDuplicateKeyError = (
  err: unknown,
): err is MongoDuplicateKeyError => {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: unknown }).code === 11000
  );
};

const isMongooseCastError = (err: unknown): err is MongooseCastError => {
  return err instanceof Error && err.name === "CastError";
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  let statusCode = 500;
  let message = "Internal server error";
  let details: unknown = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Invalid request data";
    details = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
  } else if (isMongoDuplicateKeyError(err)) {
    statusCode = 409;
    const duplicatedField = err.keyValue
      ? Object.keys(err.keyValue)[0]
      : "field";
    message = `Duplicate value for field: ${duplicatedField}`;
  } else if (isMongooseCastError(err)) {
    statusCode = 400;
    message = err.path
      ? `Invalid ${err.path}: ${String(err.value)}`
      : "Invalid resource identifier";
  }
  if (statusCode >= 500 && env.NODE_ENV !== "test") {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error(pc.red("🔴 SERVER CRITICAL ERROR: ") + pc.yellow(errMsg));
    if (err instanceof Error && err.stack) {
      console.error(pc.gray(err.stack));
    }
  }
  res.status(statusCode).json({
    status: statusCode >= 500 ? "error" : "fail",
    message,
    ...(details !== undefined && { details }),
    ...(env.NODE_ENV === "development" &&
      err instanceof Error && { stack: err.stack }),
  });
};
