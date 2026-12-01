import { pool } from "../../config/db";
import type { IEvent, IUpdateEvent } from "./event.interface";
import Request from "express";

const createEventIntoDB = async (payload: IEvent, creatorId: Number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  if (
    !title?.trim() ||
    !description?.trim() ||
    !category?.trim() ||
    !date ||
    !location?.trim() ||
    total_seats === undefined ||
    price === undefined
  ) {
    throw Object.assign(new Error("All required fields must be provided"), {
      statusCode: 400,
    });
  }

  if (!Number.isInteger(total_seats) || total_seats <= 0) {
    throw Object.assign(new Error("Total seats must be a positive integer"), {
      statusCode: 400,
    });
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    throw Object.assign(
      new Error("Price must be a valid non-negative number"),
      { statusCode: 400 },
    );
  }

  if (typeof date !== "string" || Number.isNaN(Date.parse(date))) {
    throw Object.assign(new Error("Invalid event date"), { statusCode: 400 });
  }

  const result = await pool.query(
    `
     INSERT INTO events (title,description,category,date,location,total_seats,available_seats,price,organizer_id) VALUES
     ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
        
        `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      creatorId,
    ],
  );
  return result.rows[0];
};

const getEventsFromDB = async (search?: string) => {
  if (!search) {
    const result = await pool.query(`
        SELECT * FROM events
        ORDER BY created_at DESC
    `);
    return result.rows;
  } else {
    const searchResult = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return searchResult.rows;
  }
};

const getEventByIDFromDB = async (id: number) => {
  const result = await pool.query(
    `
    SELECT
    e.id,
    e.title,
    e.description,
    e.category,
    e.date,
    e.location,
    e.total_seats,
    e.available_seats,
    e.price,
    e.organizer_id,

    json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
    ) AS organizer,

    e.created_at,
    e.updated_at

    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1;`,
    [id],
  );
  if (result.rowCount === 0) {
    throw Object.assign(new Error("event not found"), {
      statusCode: 404,
    });
  }
  return result.rows[0];
};

const updateEventIntoDB = async (
  payload: IUpdateEvent,
  id: number,
  userId: number,
) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw Object.assign(new Error("Invalid event ID"), {
      statusCode: 400,
    });
  }

  const entries = Object.entries(payload);

  if (entries.length === 0) {
    throw Object.assign(new Error("At least one field is required"), {
      statusCode: 400,
    });
  }

  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const fields: string[] = [];
  const values: unknown[] = [];

  entries.forEach(([key, value]) => {
    if (!allowedFields.includes(key)) {
      throw Object.assign(new Error(`Invalid field: ${key}`), {
        statusCode: 400,
      });
    }

    fields.push(`${key} = $${fields.length + 1}`);
    values.push(value);
  });

  const event = await pool.query(
    `SELECT organizer_id FROM events WHERE id = $1`,
    [id],
  );

  if (event.rowCount === 0) {
    throw Object.assign(new Error("Event not found"), {
      statusCode: 404,
    });
  }

  if (Number(event.rows[0].organizer_id) !== userId) {
    throw Object.assign(new Error("You are not allowed to update this event"), {
      statusCode: 403,
    });
  }

  if (payload.total_seats !== undefined) {
    if (!Number.isInteger(payload.total_seats) || payload.total_seats <= 0) {
      throw Object.assign(new Error("Total seats must be a positive integer"), {
        statusCode: 400,
      });
    }

    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );

    const sold = Number(soldResult.rows[0].sold);

    const availableSeats = payload.total_seats - sold;

    if (availableSeats < 0) {
      throw Object.assign(
        new Error("Total seats cannot be less than tickets already sold"),
        { statusCode: 400 },
      );
    }

    fields.push(`available_seats = $${fields.length + 1}`);
    values.push(availableSeats);
  }

  values.push(id);

  const query = `
    UPDATE events
    SET ${fields.join(", ")}, updated_at = NOW()
    WHERE id = $${values.length}
    RETURNING *
  `;

  const result = await pool.query(query, values);

  return result.rows[0];
};
const deleteEventFromDB = async (
  id: number,
  userId: number,
) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw Object.assign(new Error("Invalid event ID"), {
      statusCode: 400,
    });
  }
  const event = await pool.query(
    `SELECT organizer_id FROM events WHERE id = $1`,
    [id],
  );
  if (event.rowCount === 0) {
    throw Object.assign(new Error("Event not Found"), {
      statusCode: 404,
    });
  }
  if (Number(event.rows[0].organizer_id) !== userId) {
    throw Object.assign(new Error("You are not allowed to Delete this event"), {
      statusCode: 403,
    });
  }
  const bookingResult = await pool.query(
    `SELECT EXISTS (
       SELECT 1
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'
     ) AS has_bookings`,
    [id],
  );

  if (bookingResult.rows[0].has_bookings) {
    throw Object.assign(
      new Error("event has confirmed bookings"),
      { statusCode: 400 },
    );
  }
  const result = await pool.query(
    `DELETE FROM events WHERE id = $1 RETURNING *`,
    [id],
  );
  return result.rows[0];
};

export const eventService = {
  createEventIntoDB,
  getEventsFromDB,
  getEventByIDFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
