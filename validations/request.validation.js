import { z } from 'zod'

export const signupRequestBodySchema = z.object({
    firstName: z.string(),
    lastName: z.string().optional(),
    email: z.email(),
    password: z.string().min(3)
});

export const loginRequestBodySchema = z.object({
    email: z.email(),
    password: z.string().min(3)
})

export const postCarBodySchema = z.object({
    name: z.string(),
    brand: z.string(),
    pricePerDay: z.number(),
    available: z.boolean().optional(),
})

export const updateCarBodySchema = z.object({
     name: z.string().optional(),
    brand: z.string().optional(),
    pricePerDay: z.number().optional(),
    available: z.boolean().optional(),
})