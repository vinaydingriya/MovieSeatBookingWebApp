import express from 'express';
import adminAuthCtrl from '../controllers/adminAuth.controller.js'

const router = express.Router();

router.route('/admin/signin')
 .post(adminAuthCtrl.adminSignin)
router.route('/admin/signout')
 .get(adminAuthCtrl.adminSignout)
router.route('/admin/refresh-token')
 .post(adminAuthCtrl.refreshAdminToken)

export default router;
