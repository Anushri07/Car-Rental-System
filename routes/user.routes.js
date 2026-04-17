import express from 'express'
import { hashedPasswordWithSalt } from '../utils/hash.js'
import { loginRequestBodySchema, signupRequestBodySchema } from '../validations/request.validation.js'
import { getUserByEmail, createUser } from '../service/user.service.js'
import { createUserToken } from '../utils/token.js'
import { ensureAuthenticated } from '../middlewares/authentication.middleware.js'
import { getAllCars, getCarById } from '../service/car.service.js'
import { createBooking, isCarAvailable, getAllBookings } from '../service/booking.service.js'
import { bookingTable } from '../models/booking.model.js'
import { start } from 'node:repl'

const router = express.Router()

// sign up
router.post('/signup', async (req, res) => {
  const validationResult = await signupRequestBodySchema.safeParseAsync(req.body)

  if (validationResult.error) {
    return res.status(400).json({ error: validationResult.error.format() })
  }

  const { firstName, lastName, email, password } = validationResult.data

  const existingUser = await getUserByEmail(email)

  if (existingUser) {
    return res.status(400).json({ error: `user with email ${email} already exists` })
  }

  const { password: hashedPassword, salt } = hashedPasswordWithSalt(password)
  const user = await createUser(firstName, lastName, email, hashedPassword, salt)

  return res.status(201).json({ userId: user.id })
});

// login
router.post('/login', async (req, res) => {
  const validationResult = await loginRequestBodySchema.safeParseAsync(req.body)

  if (validationResult.error) {
    return res.status(400).json({ error: validationResult.error.format() })
  }

  const { email, password } = validationResult.data

  const user = await getUserByEmail(email)

  if (!user) {
    return res.status(400).json({ error: `Sign Up first, user with email does not exists.` })
  }

  const salt = user.salt
  const { password: hashedPassword } = hashedPasswordWithSalt(password, salt) // renamed the password as hashedpassword

  if (hashedPassword !== user.password) {
    return res.status(400).json({ error: 'Invalid Password' })
  }

  const token = await createUserToken({
    id: user.id,
    role: user.role,
  })

  return res.json({ token })
});

// get all cars
router.get('/cars', ensureAuthenticated, async (req, res) => {
  const cars = await getAllCars()
  return res.json(cars)
})

// get car by id
router.get('/cars/:id', ensureAuthenticated, async (req, res) => {
  const id = req.params.id
  const cars = await getCarById(id)
  return res.json(cars)
})

// book a car
router.post('/booking', ensureAuthenticated, async (req, res) => {
  const userId = req.user.id

  // take a input carId, starrtDate, endDate
  const { carId, startDate, endDate } = req.body
  const start = new Date(startDate)
  const end = new Date(endDate)

  if (isNaN(start) || isNaN(end)) {
    return res.status(400).json({ error: 'Invalid date format' })
  }

  // check if car exists
  const car = await getCarById(carId)
  if (!car) {
    return res.status(404).json({ error: 'Car not Found' })
  }
  // check if car is available or not
  const availablity = await isCarAvailable(carId, start, end)
  if (!availablity) {
    return res.status(400).json({ error: 'Car is not available for selected dates' })
  }

  const days = Math.ceil(
    (new Date(endDate) - new Date(startDate)) /
    (1000 * 60 * 60 * 24)
  );
  const totalPrice = days * car.pricePerDay;

  // if available : request to book the car 
  const booking = await createBooking(userId, carId, start, end, totalPrice)

  return res.status(201).json({ message: 'Booking Requested' })
});

// get all my bookings
router.get('/booking/:id', ensureAuthenticated, async (req, res) => {
  const userId = req.params.id
  const bookings  = await getAllBookings(userId)
  return res.json({bookings})
});

export default router