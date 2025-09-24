module.exports = (include = false) => {
  return (req, res, next) => {
    req.include = include;
    next();
  };
};
