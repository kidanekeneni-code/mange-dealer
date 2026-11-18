import { Router } from "express";
import { supabase } from "../config/supabase";

const router = Router();

router.get("/test", async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from("contact_settings")
      .select("id")
      .limit(1);

    if (error) {
      console.error("Supabase connection error:", error);

      return res.status(500).json({
        success: false,
        message: "Database connection failed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Successfully connected to Supabase!",
      database: "Mengistu Dealer PostgreSQL",
      connection: "active",
    });
  } catch (error) {
    console.error("Unexpected database error:", error);

    return res.status(500).json({
      success: false,
      message: "Unexpected database error.",
    });
  }
});

export default router;
