import { bookingTable } from "../models/booking.model.js";
import db from '../db/index.js'
import { eq, and, lte, gte } from 'drizzle-orm'
import { usersTable } from "../models/user.model.js";
import { carsTable } from "../models/car.model.js";

// need to understand this logic 
export async function isCarAvailable(carId, startDate, endDate) {
  const booking = await db
    .select()
    .from(bookingTable)
    .where(
      and(
        eq(bookingTable.carId, carId),
        eq(bookingTable.status, "APPROVED"),
        lte(bookingTable.startDate, endDate),
        gte(bookingTable.endDate, startDate)
      )
    );
  return booking.length === 0;
}

export async function createBooking(userId, carId, startDate, endDate, totalPrice) {

  const booking = await db.insert(bookingTable)
    .values({
      userId,
      carId,
      startDate,
      endDate,
      totalPrice
    }).returning({ id: bookingTable.id })

  return booking
}

export async function getAllBookings(userId) {
  const bookings = await db.select({
    bookingId:bookingTable.id,
    userId: bookingTable.userId,
    carId: bookingTable.carId,
    userName:usersTable.firstName,
    carName:carsTable.name,
    startDate: bookingTable.startDate,
    endDate: bookingTable.endDate,
    totalPrice: bookingTable.totalPrice,
    status: bookingTable.status,
  }).from(bookingTable)
  .leftJoin(usersTable, eq(usersTable.id,bookingTable.userId))
  .leftJoin(carsTable,eq(carsTable.id,bookingTable.carId))
    .where(eq(bookingTable.userId, userId))

  return bookings
}

export async function getAllBookingsAdmin() {
  const bookings = await db.select({
    bookingId:bookingTable.id,
    userId: bookingTable.userId,
    carId: bookingTable.carId,
    userName:usersTable.firstName,
    carName:carsTable.name,
    startDate: bookingTable.startDate,
    endDate: bookingTable.endDate,
    totalPrice: bookingTable.totalPrice,
    status: bookingTable.status,
  }).from(bookingTable)
  .leftJoin(usersTable, eq(usersTable.id,bookingTable.userId))
  .leftJoin(carsTable,eq(carsTable.id,bookingTable.carId))

  return bookings
}

export async function updateBookingStatus(id, status) {
  const booking = await db
    .update(bookingTable)
    .set({ status })
    .where(eq(bookingTable.id,id))
    .returning({id:bookingTable.id})
  return booking
}

export async function getBookingById(id) {
  const [booking] = await db
    .select({
      userId: bookingTable.userId,
      carId: bookingTable.carId,
      startDate: bookingTable.startDate,
      endDate: bookingTable.endDate,
      totalPrice: bookingTable.totalPrice,
      status: bookingTable.status,
    })
    .from(bookingTable)
    .where(eq(bookingTable.id, id));

  return booking;
}