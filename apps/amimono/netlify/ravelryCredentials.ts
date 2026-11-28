function createBasicAuthHeader(username?: string, password?: string) {
  return { Authorization: `Basic ${btoa(`${username}:${password}`)}` };
}

export function createRavelryAuthHeader() {
  return createBasicAuthHeader(
    process.env.RAVELRY_READ_ONLY_USERNAME,
    process.env.RAVELRY_READ_ONLY_PASSWORD,
  );
}

export function createRavelryPersonalAuthHeader() {
  return createBasicAuthHeader(
    process.env.RAVELRY_PERSONAL_USERNAME,
    process.env.RAVELRY_PERSONAL_PASSWORD,
  );
}
