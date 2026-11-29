export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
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
