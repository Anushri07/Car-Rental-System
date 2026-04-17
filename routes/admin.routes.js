import express from 'express'
import { postCarBodySchema , updateCarBodySchema} from '../validations/request.validation.js'
import { createCar, deleteCarDetails, getAllCars, getCarById, updateCar } from '../service/car.service.js'
import { ensureAuthenticated } from '../middlewares/authentication.middleware.js'
import { isAdminMiddleware } from '../middlewares/admin.middleware.js'
import { getAllBookingsAdmin, updateBookingStatus, getBookingById,isCarAvailable } from '../service/booking.service.js'

const router = express.Router()

// add car details
router.post('/cars', ensureAuthenticated, isAdminMiddleware, async (req, res) => {
    const validationResult = await postCarBodySchema.safeParseAsync(req.body)

    if (validationResult.error) {
        return res.status(400).json({ error: validationResult.error.issues })
    }

    const { name, brand, pricePerDay, available } = validationResult.data

    // check if car exists in db or not 

    // insert the car in db
    const [car] = await createCar(name, brand, pricePerDay, available);

    return res.json({ carId: car.id })
});

// get all cars
router.get('/cars', ensureAuthenticated, isAdminMiddleware, async (req, res) => {
    const cars = await getAllCars();
    return res.json({ cars })
});

// get car by id
router.get('/cars/:id', ensureAuthenticated, isAdminMiddleware, async (req, res) => {

    const id = req.params.id
    const car = await getCarById(id)
    return res.json({ car })
});

// delete car details
router.delete('/cars/:id', ensureAuthenticated, isAdminMiddleware, async (req, res) => {
  const id = req.params.id;

  try {
    const deletedCar = await deleteCarDetails(id);

    if (!deletedCar) {
      return res.status(404).json({
        error: 'Car not found'
      });
    }

    return res.json({
      message: 'Car Details deleted successfully'
    });

  } catch (error) {
    // Foreign key constraint (booking exists)
    if (error.code === '23503') {
      return res.status(400).json({
        error: 'Cannot delete car with existing bookings'
      });
    }

    return res.status(500).json({
      error: error.message
    });
  }
});

// get all bookings
router.get('/bookings',ensureAuthenticated,isAdminMiddleware, async(req,res)=>{
    const bookings = await getAllBookingsAdmin()
    return res.json({bookings})
});

// approve or reject the booking
router.patch('/booking/:id',ensureAuthenticated,isAdminMiddleware,async(req,res)=>{
    const id = req.params.id
    const {status} = req.body
    // validate status
    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        error: "Status must be APPROVED or REJECTED"
      });
    }
     // check booking exists
    const booking = await getBookingById(id);
    if (!booking) {
      return res.status(404).json({
        error: "Booking not found"
      });
    }
     // prevent re-processing
    if (booking.status !== "PENDING") {
      return res.status(400).json({
        error: "Booking already processed"
      });
    }
    if (status === "APPROVED") {
      const available = await isCarAvailable(
        booking.carId,
        booking.startDate,
        booking.endDate
      );
      if (!available) {
        return res.status(400).json({
          error: "Car is no longer available for these dates"
        });
      }
    }
     // update status
    const updatedBooking = await updateBookingStatus(id, status);

    return res.json({
      message: `Booking ${status.toLowerCase()} successfully`,
      booking: updatedBooking
    });

});


router.patch('/cars/:id', ensureAuthenticated, isAdminMiddleware, async (req, res) => {
  const id = req.params.id;

  // validate input
  const validationResult = await updateCarBodySchema.safeParseAsync(req.body);

  if (validationResult.error) {
    return res.status(400).json({
      error: validationResult.error.issues
    });
  }

  const updateData = validationResult.data;

  // 🚨 prevent empty update
  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({
      error: "At least one field is required to update"
    });
  }

  // check if car exists
  const existingCar = await getCarById(id);
  if (!existingCar) {
    return res.status(404).json({
      error: "Car not found"
    });
  }

  // update car
  const updatedCar = await updateCar(id, updateData);

  return res.json({
    message: "Car updated successfully",
    car: updatedCar
  });
});

export default router