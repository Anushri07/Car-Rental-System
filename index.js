import express from 'express'
import dotenv from 'dotenv'
import userRouter from './routes/user.routes.js'
import adminRouter from './routes/admin.routes.js'
import { authenticationMiddleware } from './middlewares/authentication.middleware.js'
import { requestLogger } from './middlewares/logger.middleware.js'
dotenv.config()


const PORT = process.env.PORT
const app = express()

app.use(express.json())
app.use(requestLogger);
app.use(authenticationMiddleware)
app.use('/users',userRouter)
app.use('/admin',adminRouter)

app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`)
})