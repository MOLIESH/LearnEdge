const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const User = require("../models/userModels");
const db = require("../config/db");

/* ===================
   REGISTER USER
=================== */
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Check existing user
    User.findUserByEmail(email, async (err, data) => {
      if (err) {
        return res.status(500).json({
          message: "Database error",
        });
      }

      if (data.length > 0) {
        return res.status(409).json({
          message: "User already exists",
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      User.createUser(
        { name, email, password: hashedPassword },
        (err) => {
          if (err) {
            return res.status(500).json({
              message: "User registration failed",
            });
          }

          res.status(201).json({
            message: "Registered Successfully",
          });
        }
      );
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

/* ===================
   LOGIN USER
=================== */
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Find user
    User.findUserByEmail(email, async (err, data) => {
      if (err) {
        return res.status(500).json({
          message: "Database error",
        });
      }

      if (data.length === 0) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const user = data[0];

      // Compare password
      const isMatch = await bcrypt.compare(
        password,
        user.password
      );

      if (!isMatch) {
        return res.status(401).json({
          message: "Invalid credentials",
        });
      }

      // Generate JWT
      const token = jwt.sign(
        { id: user.id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.status(200).json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

/* ===================
   GET USER PROFILE
=================== */
exports.getUserProfile = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT id, name, email
    FROM users
    WHERE id = ?
  `;

  db.query(sql, [userId], (err, data) => {
    if (err) {
      return res.status(500).json({ message: "Database Error" });
    }

    if (data.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(data[0]);
  });
};
