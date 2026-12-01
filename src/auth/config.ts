import { Amplify } from "aws-amplify";

// Browser configuration is public. Never put AWS credentials or a client secret here.
export const userPoolId =
  import.meta.env.VITE_COGNITO_USER_POOL_ID || "us-east-2_RnEvB2Ok9";
export const userPoolClientId =
  import.meta.env.VITE_COGNITO_CLIENT_ID || "22t4u850g7ascsmm95j3tjr2fg";
export const adminGroup = "Admins";
export const issuer = `https://cognito-idp.${userPoolId.split("_")[0]}.amazonaws.com/${userPoolId}`;

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId,
      userPoolClientId,
      loginWith: { email: true },
    },
  },
});
