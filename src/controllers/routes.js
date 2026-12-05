import { Router } from 'express';
import { homePage } from './index.js';
import { vehicleDetailPage, categoryPage } from './vehicles/vehicles.js';
import { contactValidation, showContactForm, submitContactForm } from './forms/contact.js';
import { registrationValidation, showRegistrationForm, submitRegistration } from './forms/registration.js';
import { loginValidation, showLoginForm, submitLogin, logout } from './forms/login.js';
import { reviewValidation, submitReview, showEditReview, submitEditReview, submitDeleteReview } from './reviews/reviews.js';
import { requestValidation, showRequestForm, submitRequest, myRequestsPage, requestDetailPage } from './service/requests.js';
import { dashboardHome } from './dashboard/index.js';
import { statusValidation, noteValidation, staffRequestsList, staffRequestDetail, updateStatus, submitNote } from './dashboard/requests.js';
import { requireLogin, requireRole } from '../middleware/auth.js';
import { staffReviewsList, staffDeleteReview } from './dashboard/reviews.js';
import { messagesList, toggleRead } from './dashboard/messages.js';
import { categoryValidation, categoriesPage, addCategory, editCategory, removeCategory } from './dashboard/categories.js';
import { vehicleValidation, vehiclesAdminList, showNewVehicle, submitNewVehicle, showEditVehicle, submitEditVehicle, removeVehicle } from './dashboard/vehicles.js';
import { roleValidation, usersPage, changeRole, removeUser } from './dashboard/users.js';
import { activityPage } from './dashboard/activity.js';

const router = Router();
const staffOnly = requireRole('owner', 'employee');
const ownerOnly = requireRole('owner');

// Public pages
router.get('/', homePage);
router.get('/vehicle/:id', vehicleDetailPage);
router.get('/category/:category', categoryPage);

// Forms
router.get('/contact', showContactForm);
router.post('/contact', contactValidation, submitContactForm);
router.get('/register', showRegistrationForm);
router.post('/register', registrationValidation, submitRegistration);
router.get('/login', showLoginForm);
router.post('/login', loginValidation, submitLogin);
router.post('/logout', logout);

// Logged-in users
router.post('/vehicle/:id/reviews', requireLogin, reviewValidation, submitReview);
router.get('/reviews/:id/edit', requireLogin, showEditReview);
router.post('/reviews/:id/edit', requireLogin, reviewValidation, submitEditReview);
router.post('/reviews/:id/delete', requireLogin, submitDeleteReview);
router.get('/service/new', requireLogin, showRequestForm);
router.post('/service/new', requireLogin, requestValidation, submitRequest);
router.get('/service/my-requests', requireLogin, myRequestsPage);
router.get('/service/requests/:id', requireLogin, requestDetailPage);

// Staff (owner + employee)
router.get('/dashboard', staffOnly, dashboardHome);
router.get('/dashboard/requests', staffOnly, staffRequestsList);
router.get('/dashboard/requests/:id', staffOnly, staffRequestDetail);
router.post('/dashboard/requests/:id/status', staffOnly, statusValidation, updateStatus);
router.post('/dashboard/requests/:id/notes', staffOnly, noteValidation, submitNote);
router.get('/dashboard/reviews', staffOnly, staffReviewsList);
router.post('/dashboard/reviews/:id/delete', staffOnly, staffDeleteReview);
router.get('/dashboard/messages', staffOnly, messagesList);
router.post('/dashboard/messages/:id/toggle-read', staffOnly, toggleRead);
router.get('/dashboard/vehicles', staffOnly, vehiclesAdminList);
router.get('/dashboard/vehicles/:id/edit', staffOnly, showEditVehicle);
router.post('/dashboard/vehicles/:id/edit', staffOnly, vehicleValidation, submitEditVehicle);

// Owner only
router.get('/dashboard/categories', ownerOnly, categoriesPage);
router.post('/dashboard/categories', ownerOnly, categoryValidation, addCategory);
router.post('/dashboard/categories/:id/edit', ownerOnly, categoryValidation, editCategory);
router.post('/dashboard/categories/:id/delete', ownerOnly, removeCategory);
router.get('/dashboard/vehicles/new', ownerOnly, showNewVehicle);
router.post('/dashboard/vehicles/new', ownerOnly, vehicleValidation, submitNewVehicle);
router.post('/dashboard/vehicles/:id/delete', ownerOnly, removeVehicle);
router.get('/dashboard/users', ownerOnly, usersPage);
router.post('/dashboard/users/:id/role', ownerOnly, roleValidation, changeRole);
router.post('/dashboard/users/:id/delete', ownerOnly, removeUser);
router.get('/dashboard/activity', ownerOnly, activityPage);

export default router;