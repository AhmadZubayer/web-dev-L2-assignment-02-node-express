import type { Response } from "express";
import type { TResponse } from "../types/response.type";

const sendResponse = <T>(res: Response, response: TResponse<T>) => {
  if (response.data) {
    return res.status(response.statusCode).json({
      success: response.success,
      message: response.message,
      data: response.data,
    });
  }

  return res.status(response.statusCode).json({
    success: response.success,
    message: response.message,
    errors: response.errors,
  });
};

export default sendResponse;