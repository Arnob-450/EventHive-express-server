import express, { type Application, type Request, type Response } from "express";
import cors from 'cors'



const app: Application = express();
 const corsOptions = {
  origin: 'http://localhost:3000',
  optionsSuccessStatus: 200 
}


app.use(cors(corsOptions))
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "Arnob",
  });
});

export default app

