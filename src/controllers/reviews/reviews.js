import { body, validationResult, matchedData } from 'express-validator';
import { createReview } from '../../models/reviews/reviews.js';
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

export { reviewValidation, submitReview };