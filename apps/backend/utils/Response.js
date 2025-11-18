/**
 * Standardized response utility
 * @param {Object} res - Express response object
 * @param {string} message - Response message
 * @param {*} data - Response data
 * @param {number} code - HTTP status code
 */
exports.response = (res, message, data, code) => {
  try {
    res.status(code).send({
      results: data,
      message: message,
      code: code,
      success: code >= 200 && code < 300,
    });
  } catch (err) {
    console.error("Error sending response:", err);
    res.status(500).send({
      message: "Internal server error",
      success: false,
      code: 500,
    });
  }
};
