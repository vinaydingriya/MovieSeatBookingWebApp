import express from "express";
import { getAllBookings, getAllShows, getDashboardData, isAdmin } from "../controllers/adminController.js";
import adminAuthCtrl from "../controllers/adminAuth.controller.js";

const adminRouter = express.Router();

// Protected routes - require admin authentication
adminRouter.get('/is-admin', adminAuthCtrl.requireAdminSignin, isAdmin)
adminRouter.get('/dashboard', adminAuthCtrl.requireAdminSignin, adminAuthCtrl.hasAdminAuthorization, getDashboardData)
adminRouter.get('/all-shows', adminAuthCtrl.requireAdminSignin, adminAuthCtrl.hasAdminAuthorization, getAllShows)
adminRouter.get('/all-bookings', adminAuthCtrl.requireAdminSignin, adminAuthCtrl.hasAdminAuthorization, getAllBookings)

export default adminRouter;