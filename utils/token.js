import { userTokenSchema } from "../validations/token.validation.js";
import jwt from 'jsonwebtoken'
import 'dotenv/config'

const JWT_SECRET_KEY = process.env.JWT

export async function createUserToken(payload) {
    const validationResult = await userTokenSchema.safeParseAsync(payload)

    if (validationResult.error) {
        throw new Error(validationResult.error.message)
    }

    const validatedPayloadData = validationResult.data

    const token = jwt.sign(validatedPayloadData, JWT_SECRET_KEY)

    return token
}

export function validateUserToken(token){
    try{
        const payload = jwt.verify(token,JWT_SECRET_KEY)
        return payload
    }catch(error){
        return null
    }
}