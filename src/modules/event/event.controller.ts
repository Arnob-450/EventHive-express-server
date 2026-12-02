
import { type Request, type Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sentResponce";

const createEvent = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await eventService.createEventIntoDB(req.body, req.user.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message || "Internal Server Error",
      errors: error.errors || null,
    });
  }
};

const getEvents = async (req: Request, res: Response) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;

    const result = await eventService.getEventsFromDB(search);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message || "Internal Server Error",
      errors: error.errors || null,
    });
  }
};

const getEventByID = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw Object.assign(new Error("Invalid ID"), {
        statusCode: 400,
      });
    }

    const result = await eventService.getEventByIDFromDB(id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message || "Internal Server Error",
      errors: error.errors || null,
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      throw Object.assign(new Error("Unauthorized"), {
        statusCode: 401,
      });
    }

    const id = Number(req.params.id);

    const result = await eventService.updateEventIntoDB(
      req.body,
      id,
      req.user.id,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message || "Internal Server Error",
      errors: error.errors || null,
    });
  }
};

const deleteEvent = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      throw Object.assign(new Error("Unauthorized"), {
        statusCode: 401,
      });
    }

    const id = Number(req.params.id);

    const result = await eventService.deleteEventFromDB(id, req.user.id);

    if (result) {
      sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Event deleted successfully",
        data: null,
      });
    }
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message || "Internal Server Error",
      errors: error.errors || null,
    });
  }
};

export const eventController = {
  createEvent,
  getEvents,
  getEventByID,
  updateEvent,
  deleteEvent,
};
