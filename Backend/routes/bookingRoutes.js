import express from 'express'
import authCtrl from '../controllers/auth.controller.js'
import { createBooking, getOccupiedSeats, confirmStripeSession } from '../controllers/bookingController.js';

const bookingRouter = express.Router();


bookingRouter.post('/create', authCtrl.requireSignin, createBooking);
bookingRouter.get('/seats/:showId', getOccupiedSeats);
bookingRouter.get('/confirm-session/:sessionId', confirmStripeSession);

export default bookingRouter;