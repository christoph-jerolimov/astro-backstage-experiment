/** What the network of this app answers: the request, as it arrived. */
export interface Arrived {
  method: string;
  url: string;
  /** The `Authorization` header, `null` for a request without one. */
  authorization: string | null;
}

/**
 * The network of this app: a function with the signature of `fetch` that answers every
 * request from memory. The answer is the request itself, so that a page can show what the
 * fetch API made of it. A path that ends with `/missing` gets the status 404.
 */
export const memoryNetwork: typeof fetch = async (input, init) => {
  const request = new Request(input, init);
  const arrived: Arrived = {
    method: request.method,
    url: request.url,
    authorization: request.headers.get('authorization'),
  };
  const missing = new URL(request.url).pathname.endsWith('/missing');
  return Response.json(arrived, missing ? { status: 404, statusText: 'Not Found' } : undefined);
};
