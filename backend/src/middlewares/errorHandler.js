const errorHandler = (err, req, res, next) => {
  console.error(err.message);
  
  const response = {
    success: false,
    message: err.message || 'Internal Server Error'
  };

  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(500).json(response);
};

module.exports = { errorHandler };
