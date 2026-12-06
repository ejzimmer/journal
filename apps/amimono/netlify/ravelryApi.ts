import {
  createRavelryAuthHeader,
  createRavelryPersonalAuthHeader,
} from './ravelryCredentials';

const RAVELRY_API_URL = 'https://api.ravelry.com';

type RavelryRequestInit = RequestInit & {
  access?: 'read-only' | 'personal';
};

export async function callRavelry<T>(
  path: string,
  { access = 'personal', ...init }: RavelryRequestInit = {},
): Promise<T> {
  const authHeader =
    access === 'personal'
      ? createRavelryPersonalAuthHeader()
      : createRavelryAuthHeader();
  const response = await fetch(`${RAVELRY_API_URL}${path}`, {
    ...init,
    headers: { ...authHeader, ...init.headers },
  });
  if (!response.ok) {
    throw new Error(
      `Ravelry ${path} failed with ${response.status}: ${await response.text()}`,
    );
  }
  return (await response.json()) as T;
}

export function createRavelryErrorResponse(error: unknown) {
  console.error(error);
  return Response.json({ error: String(error) }, { status: 502 });
}
