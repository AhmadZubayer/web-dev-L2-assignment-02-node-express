import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.service";
import { setAuthCookie } from "./auth.utils";

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUserDB(req.body);
    const { refreshToken, ...responseData } = result;
    setAuthCookie(res, refreshToken);

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Login successful",
      data: responseData,
    });
  } catch (error) {
    const err = error as Error;
    sendResponse(res, {
      statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err,
    });
  }
};

const signupUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.signupUserDB(req.body);
    const { refreshToken, ...responseData } = result;
    setAuthCookie(res, refreshToken);

    sendResponse(res, {
      statusCode: StatusCodes.CREATED,
      success: true,
      message: "User registered successfully",
      data: responseData,
    });
  } catch (error) {
    const err = error as Error;
    sendResponse(res, {
      statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err,
    });
  }
};

const refreshToken = async (req: Request, res: Response) => {
  try {
    const result = await authService.generateNewToken(
      req.cookies.refreshToken
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Access token generated successfully",
      data: result,
    });
  } catch (error) {
    const err = error as Error;
    sendResponse(res, {
      statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err,
    });
  }
};

export const authController = {
  loginUser,
  signupUser,
  refreshToken,
};