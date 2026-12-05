const dashboardHome = (req, res) => {
  res.render('dashboard/index', { title: 'Dashboard' });
};

export { dashboardHome };