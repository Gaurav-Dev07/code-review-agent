export const SUCCESS_RESPONSE = {
  WEB_HOOK_REGISTERED_PING: {
    status: 'success',
    message: 'Webhook registered successfully.',
    httpStatusCode: 200,
  },
};

export const ERROR_RESPONSE = {
  WEB_HOOK_REGISTRATION_FAILED: {
    status: 'error',
    message: 'Webhook registration failed.',
    data: null,
    httpStatusCode: 500,
  },
  GITHUB_OAUTH_ERROR: {
    status: 'error',
    message: 'GitHub OAuth error occurred.',
    data: null,
    httpStatusCode: 400,
  },
};
