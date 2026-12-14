/**
 * The weather backend, as a function with the signature of `fetch`. It answers at every
 * address, and tells the URL that it was asked at.
 */
export const weatherBackend: typeof fetch = async (input) => {
  const url = input instanceof Request ? input.url : String(input);
  if (new URL(url).pathname.endsWith('/forecast')) {
    return Response.json({ city: 'Hamburg', sky: 'Rain', url });
  }
  return new Response('Not found', { status: 404 });
};
