import "server-only";

import { NextResponse } from "next/server";

import { toAppError } from "./errors";

export type ApiEnvelope<T = unknown> = {
  success: boolean;
  message: string;
  data?: T;
  details?: unknown;
};

export function successResponse<T>(data: T, message = "OK", status = 200): NextResponse {
  const payload: ApiEnvelope<T> = { success: true, message, data };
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
