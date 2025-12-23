import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    show: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Show' },
    amount: { type: Number, required: true },
    bookedSeats: { type: Array, required: true },
    isPaid: { type: Boolean, default: false },
    paymentLink: { type: String },
    // Optional expiry for unpaid bookings
    expiresAt: { type: Date, default: undefined },
},{timestamps: true })

// TTL index: if expiresAt is set, MongoDB will remove the document at that time
bookingSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;