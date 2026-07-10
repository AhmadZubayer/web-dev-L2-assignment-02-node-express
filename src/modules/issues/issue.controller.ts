import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { ROLES } from "../../types/roles.constant";
import AppError from "../../utils/AppError";
import sendResponse from "../../utils/sendResponse";
import { issueService } from "./issue.service";

const createIssue = async (req: Request, res: Response) => {
  try {
    const result = await issueService.createIssue(req.body, req.user?.id as number);

    sendResponse(res, {
      statusCode: StatusCodes.CREATED,
      success: true,
      message: "Issue created successfully",
      data: result,
    });
  } catch (error) {
    const err = error as AppError;
    sendResponse(res, {
      statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err,
    });
  }
};

const getAllIssues = async (req: Request, res: Response) => {
  try {
    const sort = (req.query.sort as "newest" | "oldest") || "newest";
    const type = req.query.type as string | undefined;
    const status = req.query.status as string | undefined;

    const result = await issueService.getAllIssues(sort, type, status);

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Issues retrived successfully",
      data: result,
    });
  } catch (error) {
    const err = error as AppError;
    sendResponse(res, {
      statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err,
    });
  }
};

const getIssueById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const result = await issueService.getIssueById(id);

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Issue retrived successfully",
      data: result,
    });
  } catch (error) {
    const err = error as AppError;
    sendResponse(res, {
      statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err,
    });
  }
};

const updateIssue = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const requester = {
      id: req.user?.id as number,
      role: req.user?.role as ROLES,
    };
    const result = await issueService.updateIssue(id, req.body, requester);

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Issue updated successfully",
      data: result,
    });
  } catch (error) {
    const err = error as AppError;
    sendResponse(res, {
      statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err,
    });
  }
};

const deleteIssue = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    await issueService.deleteIssue(id);

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Issue deleted successfully",
    });
  } catch (error) {
    const err = error as AppError;
    sendResponse(res, {
      statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err,
    });
  }
};

export const issueController = {
  createIssue,
  getAllIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
};
