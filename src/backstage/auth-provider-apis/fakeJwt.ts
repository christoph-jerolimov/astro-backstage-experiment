/** The claims of a token, the part that says who the user is. */
export type Claims = Record<string, string | number | string[]>;

const encode = (value: object) =>
  btoa(JSON.stringify(value)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

/**
 * Creates a token in the format of a JSON Web Token: header, claims and signature, each
 * encoded with Base64. A real provider signs the token, this one has a signature that says
 * what it is.
 */
export function createFakeJwt(claims: Claims): string {
  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode(claims)}.fake-signature`;
}

/** Reads the claims of a token. It does not check the signature, only a backend can do that. */
export function readClaims(token: string): Claims {
  const [, claims] = token.split('.');
  return JSON.parse(atob(claims.replaceAll('-', '+').replaceAll('_', '/')));
}
