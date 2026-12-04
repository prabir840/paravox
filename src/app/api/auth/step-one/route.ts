import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkPassword,
  createStepOneToken,
  STEP_ONE_MAX_AGE_SECONDS,
} from "@/lib/auth/passwords";
import { hasValidOrigin } from "@/lib/auth/origin";
import {
  completeLoginAttempt,
  reserveLoginAttempt,
} from "@/lib/auth/rate-limit";

const requestSchema = z.object({ password: z.string().min(1).max(512) });

export async function POST(request: Request) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ error: "Request rejected" }, { status: 403 });
  }

  let reservation;
  try {
    reservation = await reserveLoginAttempt(request, 1);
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
  const valid = parsed.success && checkPassword(1, parsed.data.password);
  await completeLoginAttempt(reservation.attempt_id, valid);
  if (!valid) {
    return NextResponse.json({ error: "The password is incorrect" }, { status: 401 });
  }

  const response = NextResponse.json({ next: "/login/step-two" });
  response.cookies.set("paravox_step_one", createStepOneToken(), {
    httpOnly: true,
    maxAge: STEP_ONE_MAX_AGE_SECONDS,
    path: "/",
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
