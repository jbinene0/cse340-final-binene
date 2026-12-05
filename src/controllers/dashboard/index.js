import { countOpenRequests } from '../../models/service/staff.js';
import { countUnreadMessages } from '../../models/forms/contact.js';

const dashboardHome = async (req, res) => {
  const [openRequests, unreadMessages] = await Promise.all([
    countOpenRequests(),
    countUnreadMessages()
  ]);
  res.render('dashboard/index', { title: 'Dashboard', openRequests, unreadMessages });
};

export { dashboardHome };