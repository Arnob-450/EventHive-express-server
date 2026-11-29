export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
  created_at: Date;
  updated_at: Date;
}
export interface ISignup {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}
export interface ILogin {
  email: string;
  password: string;
}
