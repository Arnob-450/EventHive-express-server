
import { pool } from "../../config/db.js";
import { createError } from "../../utils/createError.js";
import type { ICreateBooking } from "./booking.interface.js";



const createBookingIntoDB = async (
  payload: ICreateBooking,
  attendeeId: number,
) => {
  const { event_id, tickets_booked } = payload;

  if (!Number.isInteger(event_id) || event_id <= 0) {
    throw createError("Validation Error", 400, [
      { field: "event_id", message: "Must be a positive integer" },
    ]);
  }

  if (!Number.isInteger(tickets_booked) || tickets_booked < 1) {
    throw createError("Validation Error", 400, [
      { field: "tickets_booked", message: "Must be at least 1" },
    ]);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [event_id],
    );

    if (eventResult.rows.length === 0) {
      throw createError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    if (Number(event.organizer_id) === attendeeId) {
      throw createError("You cannot book your own event", 403);
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw createError("This event has already started or passed", 400);
    }

    if (Number(event.available_seats) < tickets_booked) {
      throw createError("Sold out or insufficient seats available", 400);
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = NOW()
       WHERE id = $2`,
      [tickets_booked, event_id],
    );

    const bookingResult = await client.query(
      `INSERT INTO bookings
       (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES (
         $1,
         $2,
         $3::INTEGER,
         (SELECT price FROM events WHERE id = $1) * $3::INTEGER,
         'confirmed'
       )
       RETURNING *`,
      [event_id, attendeeId, tickets_booked],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getMyBookingsFromDB = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT
       b.id,
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId],
  );

  return result.rows;
};

const cancelBookingIntoDB = async (
  bookingId: number,
  attendeeId: number,
) => {
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw createError("Validation Error", 400, [
      { field: "id", message: "Must be a positive integer" },
    ]);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `SELECT
         b.*,
         e.date AS event_date
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.id = $1
       FOR UPDATE OF b, e`,
      [bookingId],
    );

    if (bookingResult.rows.length === 0) {
      throw createError("Booking not found", 404);
    }

    const booking = bookingResult.rows[0];

    if (Number(booking.attendee_id) !== attendeeId) {
      throw createError("You are not allowed to cancel this booking", 403);
    }

    if (booking.status === "cancelled") {
      throw createError("This booking is already cancelled", 409);
    }

    if (new Date(booking.event_date).getTime() <= Date.now()) {
      throw createError(
        "You cannot cancel a booking after the event has started",
        400,
      );
    }

    const updatedBooking = await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");

    return updatedBooking.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBookingIntoDB,
  getMyBookingsFromDB,
  cancelBookingIntoDB,
};
