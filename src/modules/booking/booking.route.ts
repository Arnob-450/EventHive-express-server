import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import auth from "../../middleware/auth.middleware.js";

const router = Router();

router.post("/",auth("attendee", "organizer"),bookingController.createBooking);
router.get("/", auth("attendee", "organizer"), bookingController.getMyBookings);
router.patch("/:id/cancel",auth("attendee", "organizer"),bookingController.cancelBooking,);

export const bookingRouter= router;
