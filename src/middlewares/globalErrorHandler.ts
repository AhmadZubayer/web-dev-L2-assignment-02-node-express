import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/AppError";
import sendResponse from "../utils/sendResponse";

const globalErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    const statusCode = err instanceof AppError ? err.statusCode : StatusCodes.INTERNAL_SERVER_ERROR;
    sendResponse(res, {
        statusCode,
        success: false,
        message: err.message,
        errors: err,
    });
};

export default globalErrorHandler;
