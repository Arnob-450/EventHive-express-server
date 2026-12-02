import express, { type Application, type Request, type Response } from "express";
import cors from 'cors'
import { authRoute, } from "./modules/auth/auth.route";
import { globalErrorHandler } from "./middleware/error.middleware";
import { eventRouter } from "./modules/event/event.route";
import { bookingRouter } from "./modules/booking/booking.route";





const app: Application = express();
 const corsOptions = {
  origin: 'http://localhost:3000',
  optionsSuccessStatus: 200 
}


app.use(cors(corsOptions))
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth",authRoute);
app.use("/api/v1/events",eventRouter)
app.use("/api/v1/bookings",bookingRouter)






app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "Arnob",
  });
});
app.use(globalErrorHandler)
 

export default app

