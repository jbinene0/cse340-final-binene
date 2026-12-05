import { getContactMessages, toggleMessageRead } from '../../models/forms/contact.js';
import { parseId } from '../../utils/parse-id.js';

const messagesList = async (req, res) => {
  const messages = await getContactMessages();
  res.render('dashboard/messages/list', { title: 'Contact Messages', messages });
};

const toggleRead = async (req, res, next) => {
  const messageId = parseId(req.params.id);
  if (!messageId) return next();

  const updated = await toggleMessageRead(messageId);
  if (!updated) return next();

  res.redirect(`/dashboard/messages#message-${messageId}`);
};

export { messagesList, toggleRead };