import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { httpError } from "../utils/httpError.js";

export function parseCookies(req, _res, next) {
  const cookieHeader = req.headers.cookie || "";
  req.cookies = Object.fromEntries(cookieHeader.split(";").map((part) => part.trim().split(/=(.*)/s).slice(0, 2)).filter(([key]) => key));
  next();
}

export function requireAuth(req, _res, next) {
  try {
    const token = req.cookies?.[config.cookieName];
    if (!token) throw httpError(401, "Please sign in to continue.", "UNAUTHENTICATED");
    const claims = jwt.verify(token, config.jwtSecret, { issuer: "creators-app" });
    req.userId = claims.sub;
    next();
  } catch (error) {
    next(error.status ? error : httpError(401, "Your session has expired. Please sign in again.", "SESSION_EXPIRED"));
  }
}

export function createSessionToken(user) {
  return jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: "7d", issuer: "creators-app" });
}

export function setSessionCookie(res, user) {
  res.cookie(config.cookieName, createSessionToken(user), {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(config.cookieName, { httpOnly: true, secure: config.isProduction, sameSite: "lax", path: "/" });
}
