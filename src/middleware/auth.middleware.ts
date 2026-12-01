import type { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sentResponce";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import { pool } from "../config/db";


type Role = "attendee" | "organizer";
interface AuthPayload extends JwtPayload {
  id: number;
  role: Role;
}


const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access ",
        });
      }
      const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access ",
        });
      }
      const decode = jwt.verify(
        token as string,
        config.jwt_secret,
      ) as AuthPayload;
      const user = await pool.query(
        `
        SELECT * From users Where id= $1
        `,
        [decode.id],
      );
      if (user.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: "user not found",
        });
      }
      if (roles.length && !roles.includes(user.rows[0].role)) {
        return res.status(403).json({
          success: false,
          message: "Forbidden access",
        });
      }
      req.user = decode;
      console.log("Decoded user:", decode);
      next();
    } catch (error: any) {
      return res.status(401).json({
        success: false,
        message: "Invalid token expired token",
      });
    }
  };
};

export default auth;
