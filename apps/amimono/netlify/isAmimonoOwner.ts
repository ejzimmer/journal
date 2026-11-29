import { createRemoteJWKSet, jwtVerify } from 'jose';
import { FIREBASE_CONFIG } from 'shared/firebaseConfig';

const FIREBASE_SIGNING_KEYS = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
  ),
);

// The same account database.rules.json lets write to the database.
const OWNER_EMAIL = 'ejzimmer@gmail.com';

export async function isAmimonoOwner(request: Request) {
  const idToken = request.headers
    .get('Authorization')
    ?.match(/^Bearer (.+)$/)?.[1];
  if (!idToken) return false;

  try {
    const { payload } = await jwtVerify(idToken, FIREBASE_SIGNING_KEYS, {
      issuer: `https://securetoken.google.com/${FIREBASE_CONFIG.projectId}`,
      audience: FIREBASE_CONFIG.projectId,
    });
    return payload.email === OWNER_EMAIL && payload.email_verified === true;
  } catch {
    return false;
  }
}
