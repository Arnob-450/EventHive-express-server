
import { pool } from "../../config/db";
import config from "../../config/env";
import { createError } from "../../utils/createError";
import type { ILogin, ISignup } from "./auth.interface";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"

const registerUserIntoDB = async (payload: ISignup) => {
  const { name, email, password, role } = payload;
  const hashPassword = await bcrypt.hash(password, 10);
  const user = await pool.query(
    `
    SELECT * FROM  users WHERE email=$1
    `,
    [email],
  );
  if (user.rowCount !== 0) {
    throw createError("User already exists", 409);
  }
  const result = await pool.query(
    `
     INSERT INTO users (name,email,password,role) VALUES
     ($1,$2,$3,COALESCE($4,'attendee')) RETURNING  id, name, email, role, created_at, updated_at
    `,
    [name, email, hashPassword, role],
  );
  return result;
};
const loginUserIntoDB = async (payload: ILogin) => {
  const { email, password } = payload;
  const user = await pool.query(
    `
        SELECT * FROM users WHERE email=$1
        `,
    [email],
  );
  if(user.rowCount===0){
      throw createError("Invalid email or password", 401);
  }
  const matchPassword = await bcrypt.compare(password,user.rows[0].password)
  if(!matchPassword){
    throw createError("Invalid email or password", 401);
  }
  const jwtPayload={
    id: user.rows[0].id,
    role: user.rows[0].role
  }
  const accessToken = jwt.sign(jwtPayload, config.jwt_secret,{
     expiresIn:'1d'
  })


  return {
  token: accessToken,
  user: {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role
  }
};
};

export const authService = {
 registerUserIntoDB,
  loginUserIntoDB
};
