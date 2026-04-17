import { pgTable, uuid, pgEnum, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./user.model.js";
import { carsTable } from "./car.model.js";

export const bookingStatusEnum = pgEnum("booking_status", [
  "PENDING",
  "APPROVED",
  "REJECTED"
]);

export const bookingTable = pgTable("bookings", {
    id: uuid().primaryKey().defaultRandom(),
    
    userId: uuid("user_id").references(()=>usersTable.id),
    carId: uuid("car_id").references(()=>carsTable.id),

    startDate : timestamp("start_date").notNull(),
    endDate : timestamp("end_date").notNull(),

    totalPrice: integer("total_price"),

    status: bookingStatusEnum().default("PENDING"),

    createdAt: timestamp("created_at").defaultNow(),
})