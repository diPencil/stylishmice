import "server-only";

import { NextResponse } from "next/server";

import { toAppError } from "./errors";

export type ApiEnvelope<T = unknown> = {
  success: boolean;
  message: string;
  data?: T;
  details?: unknown;
};

function serializeBigInt(obj: unknown): unknown {
  if (typeof obj === "bigint") {
    return obj.toString();
  }
  if (Array.isArray(obj)) {
    return obj.map(serializeBigInt);
  }
  if (obj !== null && typeof obj === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      result[key] = serializeBigInt(value);
    }
    return result;
  }
  return obj;
}

export function successResponse<T>(data: T, message = "OK", status = 200): NextResponse {
  const payload: ApiEnvelope<T> = { success: true, message, data: serializeBigInt(data) as T };
  return NextResponse.json(payload, { status });
}

export function errorResponse(error: unknown, fallbackMessage = "Request failed"): NextResponse {
  const appError = toAppError(error);
  const payload: ApiEnvelope = {
    success: false,
    message: appError.message || fallbackMessage,
    details: appError.details,
  };
  return NextResponse.json(payload, { status: appError.status });
}
