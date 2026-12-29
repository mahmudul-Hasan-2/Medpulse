import type { Request, Response } from "express";
import { ApiError } from "../../utils/apiError";
import { asyncHandler } from "../../utils/asyncHandler";
import { authService } from "./auth.service";

export const registerController = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    res.status(201).json({
      success: true,
      data: result,
    });
  },
);

export const loginController = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await authService.login(req.body);
    res.status(200).json({
      success: true,
      data: result,
    });
  },
);

export const refreshController = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await authService.refresh(req.body.refreshToken);
    res.status(200).json({
      success: true,
      data: result,
    });
  },
);

export const meController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }
    const user = await authService.me(req.user.sub);
    res.status(200).json({
      success: true,
      data: { user },
    });
  },
);
