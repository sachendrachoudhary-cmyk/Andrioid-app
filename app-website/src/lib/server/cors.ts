import { NextResponse } from "next/server";

export const MOBILE_CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
};

export function mobileJson<T>(data: T, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: MOBILE_CORS_HEADERS,
  });
}

export function mobileOptions() {
  return new NextResponse(null, {
    status: 204,
    headers: MOBILE_CORS_HEADERS,
  });
}
