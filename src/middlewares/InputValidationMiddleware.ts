import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { ISSUE_STATUS } from "../types/issueStatus.constant";
import { ISSUE_TYPE } from "../types/issueType.constant";
import { USER_ROLE } from "../types/roles.constant";
import sendResponse from "../utils/sendResponse";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateSignup = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "All fields are required",
      errors: "Missing required fields",
    });
  }

  if (!emailRegex.test(email)) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Invalid email format",
      errors: "Please provide a valid email address",
    });
  }

  if (!Object.values(USER_ROLE).includes(role)) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Role must be contributor or maintainer",
      errors: "Invalid role",
    });
  }

  next();
};

export const validateLogin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Email and password are required",
      errors: "Missing required fields",
    });
  }

  if (!emailRegex.test(email)) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Invalid email format",
      errors: "Please provide a valid email address",
    });
  }

  next();
};

export const validateCreateIssue = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { title, description, type } = req.body;

  if (!title || !description || !type) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "All fields are required",
      errors: "Missing fields",
    });
  }

  if (title.length > 150) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Title must not exceed 150 characters",
      errors: "Invalid title",
    });
  }

  if (description.length < 20) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Description must be at least 20 characters",
      errors: "Invalid description",
    });
  }

  if (!Object.values(ISSUE_TYPE).includes(type)) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Type must be bug or feature_request",
      errors: "Invalid issue type",
    });
  }

  next();
};

export const validateUpdateIssue = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { title, description, type, status } = req.body;

  if (title && title.length > 150) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Title must not exceed 150 characters",
      errors: "Invalid title",
    });
  }

  if (description && description.length < 20) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Description must be at least 20 characters",
      errors: "Invalid description",
    });
  }

  if (type && !Object.values(ISSUE_TYPE).includes(type)) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Type must be bug or feature_request",
      errors: "Invalid issue type",
    });
  }

  if (status && !Object.values(ISSUE_STATUS).includes(status)) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Status must be open, in_progress, or resolved",
      errors: "Invalid issue status",
    });
  }

  next();
};