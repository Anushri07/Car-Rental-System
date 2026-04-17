
import { pgTable, uuid, varchar, boolean, integer, timestamp } from "drizzle-orm/pg-core"

export const carsTable = pgTable("cars",{
  id: uuid().primaryKey().defaultRandom(),

  name:varchar({length:50}).notNull(),
  brand:varchar({length:50}).notNull(),
  pricePerDay:integer().notNull(),

  available:boolean().default(true),

  createdAt: timestamp("created_at").defaultNow().notNull()
})