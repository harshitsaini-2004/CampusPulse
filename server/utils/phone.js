const INDIAN_MOBILE_PATTERN = /^[6-9]\d{9}$/;

const isValidIndianMobile = (value) =>
  value === '' || INDIAN_MOBILE_PATTERN.test(value);

module.exports = {
  INDIAN_MOBILE_PATTERN,
  isValidIndianMobile,
};
