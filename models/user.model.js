
import { pgTable, uuid, varchar, timestamp, pgEnum, text } from "drizzle-orm/pg-core"
export const userRoleEnum = pgEnum('user_role', ['USER', 'ADMIN']);

export const usersTable = pgTable("users",{
    id: uuid().primaryKey().defaultRandom(),

    firstName : varchar("first_name",{length:100 }).notNull() ,
    lastName :varchar("last_name",{length:100 }) ,

    email : varchar("email",{length:255}).notNull().unique(),
    password : text("password").notNull(),
    salt: text().notNull(),

    role : userRoleEnum("role").notNull().default("USER"),

    createdAt : timestamp("created_at").defaultNow().notNull()
});