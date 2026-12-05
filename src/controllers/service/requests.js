import { body, validationResult, matchedData } from 'express-validator';
import { SERVICE_TYPES, createServiceRequest, getRequestsByUser, getRequestForUser, getRequestHistory, getRequestNotes } from '../../models/service/requests.js';
import { parseId } from '../../utils/parse-id.js';

const requestValidation = [
  body('vehicle_info').trim()
    .notEmpty().withMessage('Tell us which vehicle (year, make, model).')
    .isLength({ max: 150 }).withMessage('Vehicle info must be 150 characters or fewer.'),
  body('service_type')
    .isIn(SERVICE_TYPES).withMessage('Choose a service type.'),
  body('description').trim()
    .isLength({ max: 2000 }).withMessage('Description must be 2000 characters or fewer.')
];

const renderForm = (res, status, { errors = [], formData = {} } = {}) => {
  res.status(status).render('service/form', {
    title: 'Request Service', serviceTypes: SERVICE_TYPES, errors, formData
  });
};

const showRequestForm = (req, res) => renderForm(res, 200);

const submitRequest = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return renderForm(res, 400, { errors: errors.array(), formData: req.body });
  }

  const { vehicle_info, service_type, description } = matchedData(req);
  await createServiceRequest({
    userId: req.session.user.userId,
    vehicleInfo: vehicle_info,
    serviceType: service_type,
    description
  });

  res.redirect('/service/my-requests?submitted=1');
};

const myRequestsPage = async (req, res) => {
  const requests = await getRequestsByUser(req.session.user.userId);
  res.render('service/list', {
    title: 'My Service Requests',
    requests,
    submitted: req.query.submitted === '1'
  });
};

const requestDetailPage = async (req, res, next) => {
  const requestId = parseId(req.params.id);
  if (!requestId) return next();

  const request = await getRequestForUser(requestId, req.session.user.userId);
  if (!request) return next();

  const [history, notes] = await Promise.all([
    getRequestHistory(requestId),
    getRequestNotes(requestId)
  ]);

  res.render('service/detail', { title: 'Service Request', request, history, notes });
};

export { requestValidation, showRequestForm, submitRequest, myRequestsPage, requestDetailPage };