import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes"; // per your spec's hint
import { verifyAccessToken } from "../modules/auth/auth.utils";
import type { JwtPayload } from "jsonwebtoken";
import { authService } from "../modules/auth/auth.service";
import sendResponse from "../utils/sendResponse"; // adjust path

export const auth = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = req.headers.authorization;
        if (!token) {
            throw new Error("Unauthorized Access");
        }

        const decoded = verifyAccessToken(token) as JwtPayload;
        const userData = await authService.getUserByEmail(decoded.email);

        if (userData.rows.length === 0) {
            throw new Error("User not found");
        }

        const user = userData.rows[0];

        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        };

        next();
    } catch (error) {
        sendResponse(res, {
            statusCode: StatusCodes.UNAUTHORIZED,
            success: false,
            message: "Unauthorized Access",
            data: null,
            error: error instanceof Error ? error.message : "Invalid token",
        });
    }
};

