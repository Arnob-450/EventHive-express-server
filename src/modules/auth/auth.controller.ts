import { type Request, type Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sentResponce";

const registerUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.registerUserIntoDB(req.body,);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    let statusCode = 500;

    if (error.message === "User already exist") {
      statusCode = 409;
    } else if  (error.code === "23502") {
      statusCode = 400;
    }
    sendResponse(res, {
      statusCode,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUserIntoDB(req.body);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    let statusCode = 500;

    if (error.message === "Invalid email or password") {
      statusCode = 401;
    } else if (error.code === "23502") {
      statusCode = 400;
    }
    sendResponse(res, {
      statusCode,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const authController = {
  registerUser,
  loginUser,
};
