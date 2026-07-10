import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import sendResponse from "../utils/sendResponse";

const notFound = (req: Request, res: Response) => {
    sendResponse(res, {
        statusCode: StatusCodes.NOT_FOUND,
        success: false,
        message: `Route ${req.method} ${req.originalUrl} not found`,
        errors: "Not Found",
    });
};

export default notFound;
