const isConfigured = (value) =>
  Boolean(value && String(value).trim() && value !== "placeholder");

export const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
export const facebookAppId = process.env.REACT_APP_FACEBOOK_APP_ID;

export const isGoogleAuthEnabled = isConfigured(googleClientId);
export const isFacebookAuthEnabled = isConfigured(facebookAppId);
