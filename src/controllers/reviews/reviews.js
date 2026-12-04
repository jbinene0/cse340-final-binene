import { body, validationResult, matchedData } from 'express-validator';
import { createReview, getReviewForUser, updateReview, deleteReview } from '../../models/reviews/reviews.js';
import { renderVehicleDetail } from '../vehicles/vehicles.js';
import { parseId } from '../../utils/parse-id.js';

const reviewValidation = [
  body('rating')
    .isInt({ min: 1, max: 5 }).withMessage('Choose a rating from 1 to 5.')
    .toInt(),
  body('body').trim()
    .notEmpty().withMessage('Review text is required.')
    .isLength({ max: 2000 }).withMessage('Review must be 2000 characters or fewer.')
];

const submitReview = async (req, res, next) => {
  const vehicleId = parseId(req.params.id);
  if (!vehicleId) return next();

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const rendered = await renderVehicleDetail(req, res, vehicleId, {
      status: 400, errors: errors.array(), formData: req.body
    });
    return rendered ? undefined : next();
  }

  const { rating, body: text } = matchedData(req);
  const created = await createReview({
    vehicleId,
    userId: req.session.user.userId,
    rating,
    body: text
  });

  if (!created) {
    const rendered = await renderVehicleDetail(req, res, vehicleId, {
      status: 409, errors: [{ msg: "You've already reviewed this vehicle." }]
    });
    return rendered ? undefined : next();
  }

  res.redirect(`/vehicle/${vehicleId}#reviews`);
};

const showEditReview = async (req, res, next) => {
  const reviewId = parseId(req.params.id);
  if (!reviewId) return next();

  const review = await getReviewForUser(reviewId, req.session.user.userId);
  if (!review) return next();

  res.render('reviews/edit', { title: 'Edit Review', review, errors: [], formData: review });
};

const submitEditReview = async (req, res, next) => {
  const reviewId = parseId(req.params.id);
  if (!reviewId) return next();
  const userId = req.session.user.userId;

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const review = await getReviewForUser(reviewId, userId);
    if (!review) return next();
    return res.status(400).render('reviews/edit', {
      title: 'Edit Review', review, errors: errors.array(), formData: req.body
    });
  }

  const { rating, body: text } = matchedData(req);
  const updated = await updateReview({ reviewId, userId, rating, body: text });
  if (!updated) return next();

  res.redirect(`/vehicle/${updated.vehicle_id}#reviews`);
};

const submitDeleteReview = async (req, res, next) => {
  const reviewId = parseId(req.params.id);
  if (!reviewId) return next();

  const deleted = await deleteReview(reviewId, req.session.user.userId);
  if (!deleted) return next();

  res.redirect(`/vehicle/${deleted.vehicle_id}#reviews`);
};

export { reviewValidation, submitReview, showEditReview, submitEditReview, submitDeleteReview };