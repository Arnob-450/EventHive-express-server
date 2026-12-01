import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();
router.post('/',auth('organizer'),eventController.createEvent)
router.get('/',eventController.getEvents)
router.get('/:id',eventController.getEventByID)
router.patch('/:id',auth('organizer'),eventController.updateEvent)
router.delete('/:id',auth('organizer'),eventController.deleteEvent)

export const eventRouter= router