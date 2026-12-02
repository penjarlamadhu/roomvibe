
import jwt from "jsonwebtoken";
import env from "../config/env.js";

export const generateAccessToken = (userId) => {
  return jwt.sign(
    { id: userId, tokenType: "access" },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" }
  );
};

export const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId, tokenType: "refresh" },
    env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
};

export const verifyAccessToken = (token) => {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);

  if (decoded.tokenType !== "access") {
    throw new Error("Invalid access token.");
  }

  return decoded;
};

export const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);

  if (decoded.tokenType !== "refresh") {
    throw new Error("Invalid refresh token.");
  }

  return decoded;
};
