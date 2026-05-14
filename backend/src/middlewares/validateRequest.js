const validateRequest = (req, res, next) => {
  const { code, language } = req.body;
  if (!code || typeof code !== 'string' || code.trim() === '') {
    return res.status(400).json({ success: false, message: 'Both code and language are required' });
  }
  if (!language || typeof language !== 'string' || language.trim() === '') {
    return res.status(400).json({ success: false, message: 'Both code and language are required' });
  }
  next();
};

module.exports = { validateRequest };
