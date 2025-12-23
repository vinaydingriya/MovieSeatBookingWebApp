import Show from "../models/Show.js";
import Booking from "../models/Booking.js";
import User from "../models/user.model.js";
import stripe from 'stripe';
import { sendBookingEmail } from '../config/mailer.js'

const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);


// function to check availability of selected seats for a movie
const checkSeatsAvailability = async (showId, selectedSeats) => {
    try {
        const showData = await Show.findById(showId)
        if(!showData) return false;

        const occupiedSeats = showData.occupiedSeats;

        const isAnySeatTaken = selectedSeats.some(seat => occupiedSeats[seat]);

        return !isAnySeatTaken;
    } catch (error) {
        console.log(error.message);
        return false;
    }
}

export const createBooking = async (req, res) => {
    try {
        const userId = req.auth && req.auth._id ? req.auth._id : null;
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })
        const {showId, selectedSeats} = req.body;
        const { origin } = req.headers;


        // Check if the seat is available for the selected show
        const isAvilable = await checkSeatsAvailability(showId, selectedSeats)

        if(!isAvilable){
            return res.json({success: false, message: "Selected Seats are not available."})
        }

        //get the show deatils
        const showData = await Show.findById(showId).populate('movie');

        //Create a new booking
           const booking = await Booking.create({
               user: userId,
               show: showId,
               amount: showData.showPrice * selectedSeats.length,
               bookedSeats: selectedSeats
           })

        selectedSeats.map((seat)=> {
            showData.occupiedSeats[seat] = userId;

        })

        showData.markModified("occupiedSeats");

        await showData.save();

        //Creating line items for stripe
        const line_items = [{
            price_data: {
                currency: 'usd',
                product_data:{
                    name: showData.movie.title
                },
                unit_amount: Math.floor(booking.amount) * 100
            },
            quantity: 1
        }]

        const session = await stripeInstance.checkout.sessions.create({
            success_url : `${origin}/my-bookings?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url : `${origin}/my-bookings`,
            line_items : line_items,
            mode: 'payment',
            metadata: {
                bookingId: booking._id.toString()
            },
            expires_at: Math.floor(Date.now() / 1000) + 30 * 60, // Expires after 30 minutes
        })

        booking.paymentLink = session.url
        await booking.save()



        res.json({success: true, url: session.url})
        
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// Fallback endpoint to confirm payment when user returns with session_id
export const confirmStripeSession = async (req, res) => {
    try {
        const { sessionId } = req.params;
        if (!sessionId) return res.status(400).json({ success: false, message: 'Missing sessionId' });

        const session = await stripeInstance.checkout.sessions.retrieve(sessionId);
        const bookingId = session?.metadata?.bookingId;
        if (!bookingId) return res.status(404).json({ success: false, message: 'Booking not found for session' });

        const booking = await Booking.findById(bookingId);
        if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

        // Already paid, no-op
        if (booking.isPaid) return res.json({ success: true, message: 'Booking already confirmed' });

        booking.isPaid = true;
        await booking.save();

        // Mark seats on show as occupied
        const show = await Show.findById(booking.show).populate('movie');
        if (show) {
            (booking.bookedSeats || []).forEach(seat => {
                show.occupiedSeats[seat] = booking.user;
            });
            show.markModified('occupiedSeats');
            await show.save();
        }

        res.json({ success: true, message: 'Payment confirmed' });
        // Send confirmation email after payment
        try {
            const userDoc = await User.findById(booking.user).select('email');
            await sendBookingEmail({
                to: userDoc?.email,
                fromName: process.env.MAIL_FROM_NAME || 'MovieHouse',
                movieTitle: show?.movie?.title,
                showDateTime: show?.showDateTime,
                seats: booking.bookedSeats,
            })
        } catch (e) {
            console.error('Email send failed (confirmStripeSession)', e.message)
        }
    } catch (error) {
        console.error('confirmStripeSession error', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
}

// Stripe webhook to mark bookings as paid
export const handleStripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
        return res.status(500).send('Webhook secret not configured');
    }

    let event;
    try {
        event = stripeInstance.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err) {
        console.error('Stripe webhook signature verification failed', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;
            const bookingId = session?.metadata?.bookingId;
            if (bookingId) {
                const booking = await Booking.findById(bookingId);
                if (booking) {
                    booking.isPaid = true;
                    await booking.save();
                }
            }
        }
        res.json({ received: true });
    } catch (error) {
        console.error('Webhook handling failed', error.message);
        res.status(500).send('Webhook handling failed');
    }
}

export const getOccupiedSeats = async (req, res) => {
    try {

        const {showId} = req.params;
        const showData = await Show.findById(showId)

        const occupiedSeats = Object.keys(showData.occupiedSeats)

        res.json({success: true, occupiedSeats})
        
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}
