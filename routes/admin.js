const express = require('express');
const path = require('path');

module.exports = function(db) {
  const router = express.Router();

  function checkAuth(req, res, next) {
    const pwd = req.headers['x-admin-password'] || req.query.pwd || (req.body && req.body.password);
    if (pwd === (process.env.ADMIN_PASSWORD || 'careplus2024')) return next();
    if (req.path === '/' || req.path === '/login') return next();
    res.status(401).json({ error: 'Unauthorized' });
  }

  router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'admin.html'));
  });

  router.post('/login', (req, res) => {
    const { password } = req.body;
    if (password === (process.env.ADMIN_PASSWORD || 'careplus2024')) {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: 'Invalid password' });
    }
  });

  router.get('/appointments', checkAuth, (req, res) => {
    const { status, department, date } = req.query;
    let sql = 'SELECT * FROM appointments WHERE 1=1';
    const params = [];
    if (status) { sql += ' AND status = ?'; params.push(status); }
    if (department) { sql += ' AND department = ?'; params.push(department); }
    if (date) { sql += ' AND date = ?'; params.push(date); }
    sql += ' ORDER BY created_at DESC';
    res.json(db.query(sql, params));
  });

  router.get('/summary', checkAuth, (req, res) => {
    const q = s => db.queryOne(s)?.n || 0;
    res.json({
      total: q('SELECT COUNT(*) as n FROM appointments'),
      confirmed: q("SELECT COUNT(*) as n FROM appointments WHERE status='confirmed'"),
      cancelled: q("SELECT COUNT(*) as n FROM appointments WHERE status='cancelled'"),
      completed: q("SELECT COUNT(*) as n FROM appointments WHERE status='completed'"),
      video: q("SELECT COUNT(*) as n FROM appointments WHERE lower(mode) LIKE '%video%'"),
      today: q(`SELECT COUNT(*) as n FROM appointments WHERE date = date('now')`)
    });
  });

  router.patch('/appointments/:id/status', checkAuth, (req, res) => {
    const { status } = req.body;
    if (!['confirmed','cancelled','completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    db.run('UPDATE appointments SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true });
  });

  router.delete('/appointments/:id', checkAuth, (req, res) => {
    db.run("UPDATE appointments SET status = 'cancelled' WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  });

  return router;
};
