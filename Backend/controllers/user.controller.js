import User from "../models/user.model.js";
import extend from 'lodash/extend.js';
import errorHandler from '../controllers/error.controller.js'
import Booking from "../models/Booking.js";
import Movie from '../models/Movie.js'


const create =async (req, res, next) => {
    const user = new User(req.body)
    // user.hashed_password = req.body.password;
    try {
        await user.save()
        return res.status(200).json({
            message : "Successfully signed up!"
        })
    } catch (err) {
        return res.status(400).json({
            error: errorHandler.getErrorMessage(err)
        })
    }
    
}

const list = async (req, res) => {
    try {
        let users = await User.find().select('name email updated created')
        res.json(users)
    } catch (err) {
        return res.status(400).json({
            error: errorHandler.getErrorMessage(err)
        })

    }

}

const userById = async (req, res, next, id) => {
    try {
        let user = await User.findById(id)
        if (!user)
            return res.status(400).json({
        error: "User not found"
        })
        req.profile = user
        next()
    } catch (err) {
        return res.status(400).json({
            error: "Could not retrieve user"
        })
    }
}
const read = (req, res) => {
    req.profile.hashed_password = undefined;
    req.profile.salt = undefined;
    return res.json(req.profile)

}
const update = async (req, res, next) => {

    try {
        let user = req.profile;
        user = extend(user, req.body)
        user.updated = Date.now();
        await user.save()
        user.hashed_password = undefined
        user.salt = undefined
        res.json(user)
    } catch (err) {
        return res.status(400).json({
            error: errorHandler.getErrorMessage(err)

        })
        
    }
}
const remove = async (req, res, next) => {
    try {
        let user = req.profile;
        let deletedUser = await user.remove()
        deletedUser.hashed_password = undefined;
        deletedUser.salt = undefined
        res.json(deletedUser)
        
    } catch (err) {
        return res.status(400).json({
            error: errorHandler.getErrorMessage(err)

        })
    }
}

// Api controller function to get user bookings

const getUserBookings = async (req, res)=> {

    try {
        const userId = req.auth && req.auth._id ? req.auth._id : null;
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })
        const bookings = await Booking.find({user: userId}).populate({
            path: "show",
            populate: {path: "movie"}
        }).sort({createdAt: -1 })
        res.json({success: true, bookings})
    } catch (error) {
        console.error(error.message);
        res.json({ success: false, message: error.message});
    }
}


// API Controller function to add/remove favorite Movie in user data (toggle)
const addFavorite = async (req, res)=> {
    try {
        const { movieId } = req.body;
        const userId = req.auth && req.auth._id ? req.auth._id : null;
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })

        const user = await User.findById(userId)
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })

        const idx = user.favorites ? user.favorites.findIndex(f => f.toString() === movieId) : -1
        let message = ''
        if (idx >= 0) {
            // remove favorite
            user.favorites.splice(idx, 1)
            message = 'Removed from favorites'
        } else {
            // add favorite
            user.favorites = user.favorites || []
            user.favorites.push(movieId)
            message = 'Added to favorites'
        }

        await user.save()

        res.json({ success: true, message, favorites: user.favorites })
    } catch (error) {
        console.error(error.message);
        res.json({ success: false, message: error.message });
    }
}

// API to get favorite movies for the authenticated user
const getFavorites = async (req, res) => {
    try {
        const userId = req.auth && req.auth._id ? req.auth._id : null;
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })

        const user = await User.findById(userId).populate('favorites')
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })

        res.json({ success: true, movies: user.favorites || [] })
    } catch (error) {
        console.error(error.message)
        res.json({ success: false, message: error.message })
    }
}

export default { create, userById, list, read, update, remove, getUserBookings, addFavorite, getFavorites}