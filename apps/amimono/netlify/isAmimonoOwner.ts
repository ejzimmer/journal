// Netlify leaves package imports as runtime requires and doesn't deploy the
// workspace's shared package, so this has to be a relative import.
import { FIREBASE_CONFIG } from '../../../packages/shared/firebaseConfig';

const ACCOUNT_LOOKUP_URL = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_CONFIG.apiKey}`;

type AccountLookupResponse = {
  users?: { email?: string; emailVerified?: boolean }[];
};

// accounts:lookup rejects ID tokens that are forged, expired or from another
// Firebase project, so getting an account back proves the token is genuine.
export async function isAmimonoOwner(request: Request) {
  const ownerEmail = process.env.AMIMONO_OWNER_EMAIL;
  if (!ownerEmail) return false;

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
  return user?.email === ownerEmail && user.emailVerified === true;
}
