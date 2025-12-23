import express from 'express';
import authCtrl from '../controllers/auth.controller.js'
import userCtrl from '../controllers/user.controller.js'

const router = express.Router()

router.route('/api/users').get(userCtrl.list).post(userCtrl.create);

router.route('/api/users/:userId')
    .get(authCtrl.requireSignin, userCtrl.read)
    .put(authCtrl.requireSignin, authCtrl.hasAuthorization,userCtrl.update)
    .delete(authCtrl.requireSignin, authCtrl.hasAuthorization,userCtrl.remove)

router.param('userId', userCtrl.userById)

// Favorites endpoints
router.post('/api/user/update-favorite', authCtrl.requireSignin, userCtrl.addFavorite)
router.get('/api/user/favorites', authCtrl.requireSignin, userCtrl.getFavorites)
// User bookings
router.get('/api/user/bookings', authCtrl.requireSignin, userCtrl.getUserBookings)

export default router;


