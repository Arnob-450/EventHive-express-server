
import type { Request, Response } from "express";
import { bookingService } from "./booking.service.js";
import sendResponse from "../../utils/sentResponce.js";

const createBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.createBookingIntoDB(
      req.body,
      req.user!.id,
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message || "Something went wrong",
      errors: error.errors || null,
    });
  }
};

const getMyBookings = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getMyBookingsFromDB(req.user!.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message || "Something went wrong",
      errors: error.errors || null,
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    const result = await bookingService.cancelBookingIntoDB(
      id,
      req.user!.id,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message || "Something went wrong",
      errors: error.errors || null,
    });
  }
};

export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
