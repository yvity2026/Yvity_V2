import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET_KEY;

export function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "30d",
    algorithm : "HS256"
  });
}