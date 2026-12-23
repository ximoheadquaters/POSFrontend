import { expect, test } from 'vitest';
import { accountVerificationRedirectUrl } from './accountVerification';

test('uses the active application origin instead of the Supabase Site URL fallback', () => {
  expect(accountVerificationRedirectUrl('https://portal.ximo.example')).toBe(
    'https://portal.ximo.example/account-verified',
  );
});
