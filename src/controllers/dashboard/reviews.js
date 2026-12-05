import { getAllReviews, deleteReviewById } from '../../models/reviews/reviews.js';
import { parseId } from '../../utils/parse-id.js';

const staffReviewsList = async (req, res) => {
  const reviews = await getAllReviews();
  res.render('dashboard/reviews/list', {
    title: 'Moderate Reviews',
    reviews,
    deleted: req.query.deleted === '1'
  });
};

const staffDeleteReview = async (req, res, next) => {
  const reviewId = parseId(req.params.id);
  if (!reviewId) return next();

  const deleted = await deleteReviewById(reviewId);
  if (!deleted) return next();

  res.redirect('/dashboard/reviews?deleted=1');
};

export { staffReviewsList, staffDeleteReview };