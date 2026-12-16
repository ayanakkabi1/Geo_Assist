import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import jwt from "jsonwebtoken";

const userId = "507f1f77bcf86cd799439011";
const SECRET = "test-secret";

const { default: authMiddleware } = await import("../src/middlewares/auth.middleware.js");

const buildReq = (authorization) => ({
  get: (header) => (header.toLowerCase() === "authorization" ? authorization : undefined),
});

const run = (req) =>
  new Promise((resolve) => {
    authMiddleware(req, {}, (err) => resolve(err ?? null));
  });

describe("authMiddleware", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = SECRET;
  });

  test("rejects a missing Authorization header with 401", async () => {
    const err = await run(buildReq(undefined));
    expect(err).toMatchObject({ statusCode: 401 });
  });

  test("rejects a malformed Authorization header with 401", async () => {
    const err = await run(buildReq("Token abc"));
    expect(err).toMatchObject({ statusCode: 401 });
  });

  test("rejects an invalid token with 401", async () => {
    const err = await run(buildReq("Bearer not-a-jwt"));
    expect(err).toMatchObject({ statusCode: 401 });
  });

  test("rejects a token signed with a different secret", async () => {
    const token = jwt.sign({ sub: userId }, "wrong-secret");
    const err = await run(buildReq(`Bearer ${token}`));
    expect(err).toMatchObject({ statusCode: 401 });
  });

  test("rejects a token without a valid user id with 401", async () => {
    const token = jwt.sign({ sub: "not-an-objectid" }, SECRET);
    const err = await run(buildReq(`Bearer ${token}`));
    expect(err).toMatchObject({ statusCode: 401 });
  });

  test("sets req.auth.userId for a valid token", async () => {
    const token = jwt.sign({ sub: userId }, SECRET);
    const req = buildReq(`Bearer ${token}`);
    const err = await run(req);
    expect(err).toBeNull();
    expect(req.auth).toEqual({ userId });
  });

  test("returns 500 when JWT_SECRET is not configured", async () => {
    delete process.env.JWT_SECRET;
    const token = jwt.sign({ sub: userId }, SECRET);
    const err = await run(buildReq(`Bearer ${token}`));
    expect(err).toMatchObject({ statusCode: 500 });
    process.env.JWT_SECRET = SECRET;
  });
});
