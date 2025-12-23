import express from 'express'
import bodyParser from 'body-parser'
import cookieParser from 'cookie-parser'
import compress from 'compression'
import cors from 'cors'
import helmet from 'helmet'
import userRoutes from './routes/user.routes.js'
import authRoutes from './routes/auth.routes.js'
import adminAuthRoutes from './routes/adminAuth.routes.js'
import showRouter from './routes/showRoutes.js'
import 'dotenv/config'
import bookingRouter from './routes/bookingRoutes.js'
import adminRouter from './routes/adminRoutes.js'
import { handleStripeWebhook } from './controllers/bookingController.js'

const app = express()
// Stripe webhook endpoint needs raw body (must come before bodyParser.json())
app.post('/api/booking/stripe/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook)
//Middlewares
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(compress())
app.use(helmet())
// Configure CORS to allow requests from the frontend and allow credentials (cookies)
// When using credentials (withCredentials: true) the Access-Control-Allow-Origin
// header must be a specific origin (not '*').
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

//API routes
app.use('/', userRoutes)
app.use('/', authRoutes)
app.use('/', adminAuthRoutes)
app.get('/', (req, res) => {
    res.status(200).send("Server is live")
})
app.use('/api/show', showRouter)
app.use('/api/booking', bookingRouter)
app.use('/api/admin', adminRouter)

// Temporary debug route: list registered routes
// Remove this in production. Use it to verify which routes are mounted.
app.get('/_routes', (req, res) => {
    try {
        const routes = [];
        app._router.stack.forEach((middleware) => {
            if (middleware.route) {
                // routes registered directly on the app
                routes.push({ path: middleware.route.path, methods: middleware.route.methods });
            } else if (middleware.name === 'router' && middleware.handle && middleware.handle.stack) {
                // router middleware
                middleware.handle.stack.forEach((handler) => {
                    if (handler.route) {
                        routes.push({ path: handler.route.path, methods: handler.route.methods });
                    }
                });
            }
        });
        res.json({ success: true, routes });
    } catch (err) {
        console.error('Failed to list routes:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

export default app