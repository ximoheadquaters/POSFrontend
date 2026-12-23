export function accountVerificationRedirectUrl(origin) {
  return new URL('/account-verified', origin).toString();
}
