import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Mengistu Dealer API is running.",
    service: "mange-dealer-api",
    timestamp: new Date().toISOString(),
  });
});

export default router;