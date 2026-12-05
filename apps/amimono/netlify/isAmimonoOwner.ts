// Netlify leaves package imports as runtime requires and doesn't deploy the
// workspace's shared package, so this has to be a relative import.
import { FIREBASE_CONFIG } from '../../../packages/shared/firebaseConfig';

const ACCOUNT_LOOKUP_URL = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_CONFIG.apiKey}`;

// The same account database.rules.json lets write to the database.
const OWNER_EMAIL = 'ejzimmer@gmail.com';

type AccountLookupResponse = {
  users?: { email?: string; emailVerified?: boolean }[];
};

// Firebase Auth only returns the account for an ID token it issued for this
// project that hasn't expired, so a successful lookup is the token check.
export async function isAmimonoOwner(request: Request) {
  const idToken = request.headers
    .get('Authorization')
    ?.match(/^Bearer (.+)$/)?.[1];
  if (!idToken) return false;

  const response = await fetch(ACCOUNT_LOOKUP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
  if (!response.ok) return false;

  const { users } = (await response.json()) as AccountLookupResponse;
  const user = users?.[0];
  return user?.email === OWNER_EMAIL && user.emailVerified === true;
}
