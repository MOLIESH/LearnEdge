const jwt = require("jsonwebtoken");
require("dotenv").config();

/* ============================
   JWT Protection Middleware
============================ */

exports.protect = (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      message: "Access denied. No token provided.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user object
    req.user = { id: decoded.id };

    next();
  } catch (err) {
    return res.status(401).json({
      message: err.name === "TokenExpiredError"
        ? "Token expired. Please login again."
        : "Invalid token",
    });
  }
};


