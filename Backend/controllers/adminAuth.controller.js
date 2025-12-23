import Admin from '../models/Admin.js'
import jwt from 'jsonwebtoken';
import { expressjwt } from 'express-jwt'
import config from '../config/config.js'

// Token expiration times
const ACCESS_TOKEN_EXPIRY = '15m'  // 15 minutes
const REFRESH_TOKEN_EXPIRY = '7d'  // 7 days

const adminSignin = async (req, res) => {
    try {
        let admin = await Admin.findOne({ "email": req.body.email })
        if(!admin)
            return res.status(401).json({ error: "Admin not found" })

        if(!admin.authenticate(req.body.password)){
            return res.status(401).send({ error: "Email and password don't match." })
        }

        // Generate access token (short-lived)
        const accessToken = jwt.sign(
            { _id: admin._id, isAdmin: true }, 
            config.jwtSecret,
            { expiresIn: ACCESS_TOKEN_EXPIRY }
        )

        // Generate refresh token (long-lived)
        const refreshToken = jwt.sign(
            { _id: admin._id, isAdmin: true, type: 'refresh' }, 
            config.jwtSecret + 'REFRESH',
            { expiresIn: REFRESH_TOKEN_EXPIRY }
        )

        res.cookie('admin_token', accessToken, { 
            expire: new Date(Date.now() + 15 * 60 * 1000),
            httpOnly: false,
            sameSite: 'strict'
        })
        
        res.cookie('admin_refresh_token', refreshToken, { 
            expire: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            httpOnly: false,
            sameSite: 'strict'
        })
        
        return res.json({
            accessToken,
            refreshToken,
            admin: {
                _id: admin._id,
                email: admin.email,
                isAdmin: true
            }
        })
    } catch (err) {
        return res.status(401).json({
            error: "Could not sign in"
        })
    }
}

const adminSignout = (req, res) =>{
    res.clearCookie("admin_token")
    res.clearCookie("admin_refresh_token")
    return res.status('200').json({
         message: "Admin signed out"
    })
}

// Refresh access token using refresh token
const refreshAdminToken = async (req, res) => {
    try {
        const refreshToken = req.body.refreshToken || req.cookies.admin_refresh_token
        
        if (!refreshToken) {
            return res.status(401).json({ error: "Refresh token not provided" })
        }

        // Verify refresh token
        const decoded = jwt.verify(refreshToken, config.jwtSecret + 'REFRESH')
        
        if (!decoded._id || !decoded.isAdmin) {
            return res.status(401).json({ error: "Invalid refresh token" })
        }

        // Find admin to verify still exists
        const admin = await Admin.findById(decoded._id)
        if (!admin) {
            return res.status(401).json({ error: "Admin not found" })
        }

        // Generate new access token
        const newAccessToken = jwt.sign(
            { _id: admin._id, isAdmin: true }, 
            config.jwtSecret,
            { expiresIn: ACCESS_TOKEN_EXPIRY }
        )

        res.cookie('admin_token', newAccessToken, { 
            expire: new Date(Date.now() + 15 * 60 * 1000),
            httpOnly: false,
            sameSite: 'strict'
        })

        return res.json({
            accessToken: newAccessToken,
            message: "Token refreshed successfully"
        })
    } catch (err) {
        return res.status(401).json({
            error: "Could not refresh token - " + err.message
        })
    }
}

const requireAdminSignin = expressjwt({
    secret: config.jwtSecret,
    algorithms: ['HS256'],
    userProperty: 'auth'
})

const hasAdminAuthorization = (req, res, next) => {
    if(!req.auth || !req.auth.isAdmin) {
        return res.status('403').json({
            error: "Admin is not authorized"
        })
    }
    next();
} 

export default { adminSignin, adminSignout, refreshAdminToken, requireAdminSignin, hasAdminAuthorization }
