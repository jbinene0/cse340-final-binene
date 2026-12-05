import { body, validationResult, matchedData } from 'express-validator';
import { STATUSES, getAllRequests, getRequestById, updateRequestStatus, addNote } from '../../models/service/staff.js';
import { getRequestHistory, getRequestNotes } from '../../models/service/requests.js';
import { parseId } from '../../utils/parse-id.js';

const statusValidation = [
  body('status').isIn(STATUSES).withMessage('Choose a valid status.')
];

const noteValidation = [
  body('note').trim()
    .notEmpty().withMessage('Note cannot be empty.')
    .isLength({ max: 2000 }).withMessage('Note must be 2000 characters or fewer.')
];

// Renders the staff request page. Returns false if the request doesn't exist.
const renderStaffRequest = async (res, requestId, { status = 200, errors = [], noteText = '', updated = '' } = {}) => {
  const request = await getRequestById(requestId);
  if (!request) return false;

  const [history, notes] = await Promise.all([
    getRequestHistory(requestId),
    getRequestNotes(requestId)
  ]);

  res.status(status).render('dashboard/requests/detail', {
    title: `Request #${requestId}`,
    request, history, notes,
    statuses: STATUSES,
    errors, noteText, updated
  });
  return true;
};

const staffRequestsList = async (req, res) => {
  const filter = STATUSES.includes(req.query.status) ? req.query.status : null;
  const requests = await getAllRequests(filter);
  res.render('dashboard/requests/list', {
    title: 'Service Requests', requests, statuses: STATUSES, filter
  });
};

const staffRequestDetail = async (req, res, next) => {
  const requestId = parseId(req.params.id);
  if (!requestId) return next();
  if (!(await renderStaffRequest(res, requestId, { updated: req.query.updated }))) next();
};

const updateStatus = async (req, res, next) => {
  const requestId = parseId(req.params.id);
  if (!requestId) return next();

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const rendered = await renderStaffRequest(res, requestId, { status: 400, errors: errors.array() });
    return rendered ? undefined : next();
  }

  const { status } = matchedData(req);
  const result = await updateRequestStatus({
    requestId,
    newStatus: status,
    staffId: req.session.user.userId
  });
  if (!result) return next();

  res.redirect(`/dashboard/requests/${requestId}?updated=${result.changed ? 'status' : 'nochange'}`);
};

const submitNote = async (req, res, next) => {
  const requestId = parseId(req.params.id);
  if (!requestId) return next();

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const rendered = await renderStaffRequest(res, requestId, {
      status: 400, errors: errors.array(), noteText: req.body.note
    });
    return rendered ? undefined : next();
  }

  const request = await getRequestById(requestId);
  if (!request) return next();

  const { note } = matchedData(req);
  await addNote({ requestId, authorId: req.session.user.userId, note });

  res.redirect(`/dashboard/requests/${requestId}?updated=note`);
};

export {
  statusValidation, noteValidation,
  staffRequestsList, staffRequestDetail, updateStatus, submitNote
};