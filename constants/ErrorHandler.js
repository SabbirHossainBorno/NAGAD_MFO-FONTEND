// constants/ErrorHandler.js

/**
 * Centralized Error Handler for Frontend
 * Maps error codes to user-friendly messages and actions
 */

const ErrorMessages = {
  // File Upload Errors
  730: {
    title: 'Upload Failed',
    message: 'Unable to upload file. Please check file format and size.',
    action: 'Use JPEG, PNG, or PDF files under 5MB',
  },
  731: {
    title: 'Save Failed',
    message: 'Unable to save file. Please try again.',
    action: 'Check your connection and try again',
  },
  735: {
    title: 'Document Save Failed',
    message: 'Unable to save documents. Please check your files and try again.',
    action: 'Verify all documents are valid and retry',
  },

  // Notification Errors
  736: {
    title: 'Server Error',
    message: 'Unable to create notification. Application rolled back.',
    action: 'Please try submitting again',
  },
  737: {
    title: 'Notification Failed',
    message: 'Notification could not be sent.',
    action: 'Check your notification settings',
  },

  // Database Errors
  740: {
    title: 'Connection Error',
    message: 'Unable to connect to database.',
    action: 'Please try again later',
  },
  742: {
    title: 'Duplicate Entry',
    message: 'This record already exists.',
    action: 'Use a different value',
  },

  // Application Errors
  750: {
    title: 'Invalid Bank Account',
    message: 'Please provide valid bank account details.',
    action: 'Check bank name and account number',
  },
  751: {
    title: 'Missing Information',
    message: 'Please fill in all required fields.',
    action: 'Complete all required fields',
  },
  752: {
    title: 'Already Submitted',
    message: 'This application has already been submitted.',
    action: 'View existing application',
  },
  753: {
    title: 'Submission Failed',
    message: 'Application submission failed and was rolled back.',
    action: 'Please try submitting again',
  },

  // Authentication Errors
  760: {
    title: 'Login Failed',
    message: 'Email or password is incorrect.',
    action: 'Check your credentials or reset password',
  },
  761: {
    title: 'Session Expired',
    message: 'Your session has expired.',
    action: 'Please login again',
  },
  762: {
    title: 'Invalid Session',
    message: 'Your session is invalid.',
    action: 'Clear cache and re-login',
  },

  // Merchant Errors
  770: {
    title: 'Not Found',
    message: 'Merchant record does not exist.',
    action: 'Verify merchant information',
  },
  771: {
    title: 'Already Exists',
    message: 'This merchant is already registered.',
    action: 'Use different credentials',
  },
  772: {
    title: 'Wallet Already Used',
    message: 'This wallet number is already registered.',
    action: 'Use a different wallet number',
  },
  773: {
    title: 'NID Already Used',
    message: 'This NID is already registered with another merchant.',
    action: 'Use a different NID',
  },

  // Rate Limiting Errors
  780: {
    title: 'Too Many Requests',
    message: 'Too many requests. Please wait before trying again.',
    action: 'Wait a few minutes and retry',
  },

  // Generic Errors
  500: {
    title: 'Server Error',
    message: 'Something went wrong. Please try again later.',
    action: 'Try again or contact support',
  },
  400: {
    title: 'Invalid Request',
    message: 'Invalid request. Please check your input.',
    action: 'Verify your information and try again',
  },
  401: {
    title: 'Unauthorized',
    message: 'Please login to continue.',
    action: 'Login to your account',
  },
  403: {
    title: 'Access Denied',
    message: 'You do not have permission to access this resource.',
    action: 'Contact administrator for access',
  },
  404: {
    title: 'Not Found',
    message: 'Requested resource not found.',
    action: 'Verify the information and try again',
  },
  422: {
    title: 'Validation Error',
    message: 'Please check all required fields.',
    action: 'Complete all required fields correctly',
  },
};

// Default error for unknown codes
const DEFAULT_ERROR = {
  title: 'Error',
  message: 'An unexpected error occurred.',
  action: 'Please try again or contact support',
};

export const getErrorByCode = (errorCode) => {
  return ErrorMessages[errorCode] || DEFAULT_ERROR;
};

export const showErrorAlert = (errorCode, customMessage = null, alertFunction) => {
  const error = getErrorByCode(errorCode);
  
  alertFunction(
    error.title,
    customMessage || error.message,
    [
      { 
        text: 'OK', 
        onPress: () => console.log(`Error ${errorCode} acknowledged`) 
      },
      { 
        text: 'Retry', 
        onPress: () => console.log(`Retry action for error ${errorCode}`),
        style: 'cancel'
      }
    ]
  );
};

export default {
  getErrorByCode,
  showErrorAlert,
  ErrorMessages,
};