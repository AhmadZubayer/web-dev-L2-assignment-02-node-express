import { Router } from "express";
import { validateLogin, validateSignup } from "../../middlewares/InputValidationMiddleware";
import { authController } from "./auth.controller";

const router = Router();
router.post("/signup", validateSignup, authController.signupUser);
router.post("/login", validateLogin, authController.loginUser);

export const authRoutes = router;