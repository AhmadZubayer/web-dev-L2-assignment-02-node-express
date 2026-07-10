import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();
router.post("/signup", authController.loginUser);
router.post("/login", authController.loginUser);