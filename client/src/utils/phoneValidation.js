export const sanitizeMobileNumber = (value) => value.replace(/\D/g, '').slice(0, 10);

export const getMobileValidationMessage = (value) => {
  if (!value) return '';
  if (value.length !== 10) return 'Mobile number must contain exactly 10 digits.';
  if (!/^[6-9]\d{9}$/.test(value)) {
    return 'Please enter a valid 10-digit Indian mobile number.';
  }
  return '';
};
