import { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { supabase } from "../config/supabase";
import { env } from "../config/env";

// CLIENT REGISTRATION
export const register: RequestHandler = async (req, res, next) => {
  try {
    const { fullName, email, password, phone } = req.body;

    // Validate required fields
    if (!fullName || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Full name, email, and password are required.",
      });
      return;
    }

    // Validate input types
    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid input format.",
      });
      return;
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 150) {
      res.status(400).json({
        success: false,
        message: "Full name must contain between 2 and 150 characters.",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
      return;
    }

    if (password.length > 72) {
      res.status(400).json({
        success: false,
        message: "Password cannot exceed 72 characters.",
      });
      return;
    }

    // Hash the password before saving it
    const passwordHash = await bcrypt.hash(password, 12);

    // Always create a client account
    const { data, error } = await supabase
      .from("app_users")
      .insert({
        full_name: cleanName,
        email: cleanEmail,
        phone: typeof phone === "string" ? phone.trim() || null : null,
        password_hash: passwordHash,
        role: "client",
      })
      .select("id, full_name, email, phone, role, created_at")
      .single();

    if (error) {
      if (error.code === "23505") {
        res.status(409).json({
          success: false,
          message: "An account with this email already exists.",
        });
        return;
      }

      console.error("Registration database error:", error);
      res.status(500).json({
        success: false,
        message: "Unable to create your account.",
      });
      return;
    }

    // Generate JWT
    const token = jwt.sign({ role: data.role }, env.jwtSecret, {
      subject: data.id,
      expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
    });

    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      user: data,
    });
  } catch (error) {
    next(error);
  }
};

// CLIENT LOGIN
export const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    // Find the account
    const { data: user, error } = await supabase
      .from("app_users")
      .select(
        "id, full_name, email, phone, password_hash, role, is_active, created_at",
      )
      .eq("email", cleanEmail)
      .maybeSingle();

    if (error) {
      console.error("Login database error:", error);
      res.status(500).json({
        success: false,
        message: "Unable to process login.",
      });
      return;
    }

    // Use a generic message to avoid revealing whether an email exists
    if (!user || !user.is_active) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    // Compare entered password with stored password hash
    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    // Generate JWT
    const token = jwt.sign({ role: user.role }, env.jwtSecret, {
      subject: user.id,
      expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
    });

    // Never send password_hash to the frontend
    const safeUser = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      created_at: user.created_at,
    };

    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: safeUser,
    });
  } catch (error) {
    next(error);
  }
};

// GET CURRENT LOGGED-IN USER
export const getCurrentUser: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.auth?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const { data: user, error } = await supabase
      .from("app_users")
      .select("id, full_name, email, phone, role, created_at")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Get current user error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to retrieve your account.",
      });
      return;
    }

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};
