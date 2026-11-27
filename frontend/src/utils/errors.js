// Normalises backend errors. The OpenAPI spec documents only the 422 shape
// ({detail: [{loc, msg, type}]}); FastAPI's default HTTPException shape
// ({detail: "text"}) is handled too.
export function getErrorMessage(error, fallback = 'Something went wrong. Try again.') {
  if (!error?.response) {
    if (error?.code === 'ECONNABORTED') return 'The request timed out. Try again.';
    return 'Cannot reach the Nexora API. Check that the backend is running and VITE_API_BASE_URL is correct.';
  }
  const detail = error.response.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = Array.isArray(item.loc) ? item.loc.filter((p) => p !== 'body').join('.') : '';
        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .join('; ');
  }
  return fallback;
}
