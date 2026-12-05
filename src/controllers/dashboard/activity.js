import { getRecentActivity } from '../../models/dashboard/activity.js';

const activityPage = async (req, res) => {
  const activity = await getRecentActivity();
  res.render('dashboard/activity', { title: 'System Activity', activity });
};

export { activityPage };