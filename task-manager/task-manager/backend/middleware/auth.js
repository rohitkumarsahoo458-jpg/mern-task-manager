const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  // Get token from the header
  const token = req.header('Authorization');
  
  // Check if no token is present
  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    // Standard format is "Bearer <TOKEN>", so we split by space and grab index 1
    const decoded = jwt.verify(token.split(" ")[1], process.env.JWT_SECRET);
    
    // Add the user ID from the token payload into the request object
    req.user = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};