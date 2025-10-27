import jwt from "jsonwebtoken";
import Company from "../models/Company.js";

export const protectCompany = async (req, res, next) => {
  try {
    // ✅ Get token from header, query, or authorization bearer
    const token =
      req.headers.token ||
      req.query.token ||
      (req.headers.authorization?.startsWith("Bearer")
        ? req.headers.authorization.split(" ")[1]
        : null);

    if (!token) {
      return res.json({
        success: false,
        message: "Not authorized, Login Again",
      });
    }

    // ✅ Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Attach company to request (excluding password)
    req.company = await Company.findById(decoded.id).select("-password");

    if (!req.company) {
      return res.json({ success: false, message: "Company not found" });
    }

    next();
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};
