import { getVehicleById, getVehicleImages, getVehiclesByCategory } from '../../models/vehicles/vehicles.js';
import { getCategoryByName } from '../../models/vehicles/categories.js';
import { getReviewsByVehicle } from '../../models/reviews/reviews.js';
import { parseId } from '../../utils/parse-id.js';

// Renders the detail page. Returns false if the vehicle doesn't exist.
const renderVehicleDetail = async (req, res, vehicleId, { status = 200, errors = [], formData = {} } = {}) => {
  const vehicle = await getVehicleById(vehicleId);
  if (!vehicle) return false;

  const [images, reviews] = await Promise.all([
    getVehicleImages(vehicleId),
    getReviewsByVehicle(vehicleId)
  ]);

  const currentUser = req.session.user;
  const userReview = currentUser ? reviews.find(r => r.user_id === currentUser.userId) : null;

  res.status(status).render('vehicles/detail', {
    title: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    vehicle, images, reviews, userReview, errors, formData
  });
  return true;
};

const vehicleDetailPage = async (req, res, next) => {
  const vehicleId = parseId(req.params.id);
  if (!vehicleId) return next();
  if (!(await renderVehicleDetail(req, res, vehicleId))) next();
};

const categoryPage = async (req, res, next) => {
  const category = await getCategoryByName(req.params.category);
  if (!category) return next();

  const vehicles = await getVehiclesByCategory(category.category_id);
  res.render('vehicles/list', { title: category.name, category, vehicles });
};

export { vehicleDetailPage, categoryPage, renderVehicleDetail };