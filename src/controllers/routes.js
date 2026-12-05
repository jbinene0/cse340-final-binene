import { Router } from 'express';
import { homePage } from './index.js';
import { vehicleDetailPage, categoryPage } from './vehicles/vehicles.js';
import { contactValidation, showContactForm, submitContactForm } from './forms/contact.js';
import { registrationValidation, showRegistrationForm, submitRegistration } from './forms/registration.js';
import { loginValidation, showLoginForm, submitLogin, logout } from './forms/login.js';
import { reviewValidation, submitReview, showEditReview, submitEditReview, submitDeleteReview } from './reviews/reviews.js';
import { requireLogin, requireRole } from '../middleware/auth.js';
import { requestValidation, showRequestForm, submitRequest, myRequestsPage, requestDetailPage } from './service/requests.js';


const router = Router();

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

export default router;