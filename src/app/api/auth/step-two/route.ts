import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkPassword, isValidStepOneToken } from "@/lib/auth/passwords";
import { hasValidOrigin } from "@/lib/auth/origin";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { createSession, sessionCookieOptions } from "@/lib/auth/sessions";
import { completeLoginAttempt, reserveLoginAttempt } from "@/lib/auth/rate-limit";

const requestSchema = z.object({ password: z.string().min(1).max(512) });

export async function POST(request: Request) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ error: "Request rejected" }, { status: 403 });
  }

  const cookieStore = await cookies();
  if (!isValidStepOneToken(cookieStore.get("paravox_step_one")?.value)) {
    return NextResponse.json({ error: "Complete step one first" }, { status: 403 });
  }

  let reservation;
  try {
    reservation = await reserveLoginAttempt(request, 2);
  } catch {
    return NextResponse.json({ error: "Authentication is temporarily unavailable" }, { status: 503 });
  }
  if (!reservation.allowed || !reservation.attempt_id) {
    return NextResponse.json({ error: "The password is incorrect" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    await completeLoginAttempt(reservation.attempt_id, false);
    return NextResponse.json({ error: "Enter the password" }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  const valid = parsed.success && checkPassword(2, parsed.data.password);
  await completeLoginAttempt(reservation.attempt_id, valid);
  if (!valid) {
    return NextResponse.json({ error: "The password is incorrect" }, { status: 401 });
  }

  const sessionToken = await createSession();
  const response = NextResponse.json({ next: "/welcome" });
  response.cookies.set(SESSION_COOKIE_NAME, sessionToken, sessionCookieOptions());
  response.cookies.set("paravox_step_one", "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
