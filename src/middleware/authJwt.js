// src/middleware/authJwt.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const verifyToken = (req, res, next) => {
  const token =
    req.cookies.token || req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(403).json({ message: "No token provided" });
  }
  console.log("🍪 Cookies:", req.cookies);
  console.log("🧠 Authorization Header:", req.headers.authorization);
  console.log("🪙 Token Extracted:", token);

  jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const user = await User.findById(decoded.id)
        .populate("franchiseId")
        .populate("channelPartnerId");

      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      if (!user.isActive) {
        return res.status(401).json({ message: "User account is deactivated" });
      }

      req.user = user;

      next();
    } catch (error) {
      console.error("Auth middleware error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });
};

export default verifyToken;
