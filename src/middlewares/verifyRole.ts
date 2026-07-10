import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import sendResponse from "../utils/sendResponse";
import type { ROLES } from "../types/roles.constant";

export const verifyRole = (...allowedRoles: ROLES[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            sendResponse(res, {
                statusCode: StatusCodes.FORBIDDEN,
                success: false,
                message: "Forbidden: you dont have access for this action",
                data: null,
                errors: `Unauthorized Access`,
            });
            return;
        }
        next();
    };
};