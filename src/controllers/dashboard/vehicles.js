import { body, validationResult, matchedData } from 'express-validator';
import {
  getVehicleById, getVehicleImages, getAllVehiclesAdmin, createVehicle, updateVehicle, deleteVehicle
} from '../../models/vehicles/vehicles.js';
import { getAllCategories } from '../../models/vehicles/categories.js';
import { parseId } from '../../utils/parse-id.js';

const maxYear = new Date().getFullYear() + 1;

const vehicleValidation = [
  body('make').trim()
    .notEmpty().withMessage('Make is required.')
    .isLength({ max: 50 }).withMessage('Make must be 50 characters or fewer.'),
  body('model').trim()
    .notEmpty().withMessage('Model is required.')
    .isLength({ max: 50 }).withMessage('Model must be 50 characters or fewer.'),
  body('year')
    .isInt({ min: 1900, max: maxYear }).withMessage(`Year must be between 1900 and ${maxYear}.`)
    .toInt(),
  body('price').trim()
    .isDecimal({ decimal_digits: '0,2' }).withMessage('Price must be a number with up to 2 decimal places.')
    .custom(value => Number(value) >= 0 && Number(value) <= 99999999.99)
    .withMessage('Price must be between 0 and 99,999,999.99.'),
  body('mileage')
    .isInt({ min: 0, max: 2000000 }).withMessage('Mileage must be a whole number from 0 to 2,000,000.')
    .toInt(),
  body('category_id')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 }).withMessage('Choose a valid category.')
    .custom(async (id) => {
      const categories = await getAllCategories();
      if (!categories.some(c => c.category_id === Number(id))) {
        throw new Error('Choose a valid category.');
      }
    }),
  body('description').trim()
    .isLength({ max: 2000 }).withMessage('Description must be 2000 characters or fewer.'),
  body('image_url').trim()
    .isLength({ max: 255 }).withMessage('Image URL must be 255 characters or fewer.')
    .custom((value) => {
      if (!value) return true; // blank = no image
      // A file in public/images/vehicles, e.g. /images/vehicles/ford-f150.jpg
      if (/^\/images\/vehicles\/[A-Za-z0-9_-]+\.(jpe?g|png|webp)$/i.test(value)) return true;
      // Or a full https:// link
      let url;
      try {
        url = new URL(value);
      } catch {
        throw new Error('Image must be /images/vehicles/<file> or an https:// link.');
      }
      if (url.protocol !== 'https:') {
        throw new Error('Image links must start with https://.');
      }
      return true;
    }),
  body('image_alt').trim()
    .isLength({ max: 255 }).withMessage('Image description must be 255 characters or fewer.')
    .custom((value, { req }) => {
      if (req.body.image_url && !value) {
        throw new Error('Add a short image description (alt text) for screen readers.');
      }
      return true;
    })
];

// Turn validated form data into what the model expects
const toVehicleData = (req) => {
  const data = matchedData(req);
  return {
    categoryId: data.category_id ? Number(data.category_id) : null,
    make: data.make,
    model: data.model,
    year: data.year,
    price: data.price,
    mileage: data.mileage,
    description: data.description || null,
    isAvailable: req.body.is_available === 'on',
    isFeatured: req.body.is_featured === 'on',
    imageUrl: data.image_url || null,
    imageAlt: data.image_alt || null
  };
};

const renderForm = (res, status, { heading, action, formData = {}, errors = [] }) => {
  res.status(status).render('dashboard/vehicles/form', {
    title: heading, heading, action, formData, errors
  });
};

const vehiclesAdminList = async (req, res) => {
  const vehicles = await getAllVehiclesAdmin();
  const messages = { added: 'Vehicle added.', updated: 'Vehicle updated.', deleted: 'Vehicle deleted.' };
  res.render('dashboard/vehicles/list', {
    title: 'Manage Vehicles', vehicles, message: messages[req.query.done] || ''
  });
};

const showNewVehicle = (req, res) => {
  renderForm(res, 200, {
    heading: 'Add Vehicle', action: '/dashboard/vehicles/new', formData: { is_available: true }
  });
};

const submitNewVehicle = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return renderForm(res, 400, {
      heading: 'Add Vehicle', action: '/dashboard/vehicles/new',
      formData: req.body, errors: errors.array()
    });
  }
  await createVehicle(toVehicleData(req));
  res.redirect('/dashboard/vehicles?done=added');
};

const showEditVehicle = async (req, res, next) => {
  const vehicleId = parseId(req.params.id);
  if (!vehicleId) return next();

  const [vehicle, images] = await Promise.all([
    getVehicleById(vehicleId),
    getVehicleImages(vehicleId)
  ]);
  if (!vehicle) return next();

  const primary = images.find(image => image.is_primary);

  renderForm(res, 200, {
    heading: `Edit ${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    action: `/dashboard/vehicles/${vehicleId}/edit`,
    formData: {
      ...vehicle,
      image_url: primary ? primary.image_url : '',
      image_alt: primary ? primary.alt_text : ''
    }
  });
};

const submitEditVehicle = async (req, res, next) => {
  const vehicleId = parseId(req.params.id);
  if (!vehicleId) return next();

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return renderForm(res, 400, {
      heading: 'Edit Vehicle', action: `/dashboard/vehicles/${vehicleId}/edit`,
      formData: req.body, errors: errors.array()
    });
  }

  const updated = await updateVehicle(vehicleId, toVehicleData(req));
  if (!updated) return next();
  res.redirect('/dashboard/vehicles?done=updated');
};

const removeVehicle = async (req, res, next) => {
  const vehicleId = parseId(req.params.id);
  if (!vehicleId) return next();

  const deleted = await deleteVehicle(vehicleId);
  if (!deleted) return next();
  res.redirect('/dashboard/vehicles?done=deleted');
};

export {
  vehicleValidation, vehiclesAdminList,
  showNewVehicle, submitNewVehicle,
  showEditVehicle, submitEditVehicle, removeVehicle
};