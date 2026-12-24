export const DEFAULT_API_BASE_URL = 'https://mlevening-rm3d.onrender.com';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

// Verified against https://mlevening-rm3d.onrender.com/openapi.json
export const PREDICT_ENDPOINT = '/insert';
export const HEALTH_ENDPOINT = '/test';
export const HTTP_METHOD = 'POST';
export const REQUEST_PAYLOAD_KEY = 'StudyHours';
export const RESPONSE_MARKS_KEY = 'u r marks is';

const SLOW_SERVER_THRESHOLD_MS = 3000;
const REQUEST_TIMEOUT_MS = 65000;

export class ApiError extends Error {
  constructor(message, { status = null, code = 'API_ERROR' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Formats FastAPI 422 or JSON error payloads into a human-readable message.
 */
async function extractErrorMessage(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    return null;
  }

  if (!payload || typeof payload !== 'object') return null;

  if (Array.isArray(payload.detail)) {
    const details = payload.detail
      .map((item) => {
        if (!item) return null;
        const field = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : null;
        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .filter(Boolean);
    if (details.length > 0) return details.join(' · ');
  }

  if (typeof payload.detail === 'string') return payload.detail;
  if (typeof payload.message === 'string') return payload.message;
  return null;
}

/**
 * Calls the ML backend to predict marks from study hours.
 * Invokes `onSlowWakeup(true)` if the server has not responded within 3 seconds.
 */
export async function predictMarks(studyHours, { onSlowWakeup } = {}) {
  const hours = Number(studyHours);
  if (!Number.isFinite(hours) || hours < 0 || hours > 24) {
    throw new ApiError('Please enter valid study hours between 0 and 24.', {
      code: 'VALIDATION_ERROR',
    });
  }

  const controller = new AbortController();
  let slowTimerId = null;
  let timeoutId = null;

  if (typeof onSlowWakeup === 'function') {
    slowTimerId = setTimeout(() => {
      onSlowWakeup(true);
    }, SLOW_SERVER_THRESHOLD_MS);
  }

  timeoutId = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${PREDICT_ENDPOINT}`, {
      method: HTTP_METHOD,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ [REQUEST_PAYLOAD_KEY]: hours }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const serverDetail = await extractErrorMessage(response);

      if (response.status === 422) {
        throw new ApiError(
          serverDetail || 'The server rejected the input format (HTTP 422).',
          { status: 422, code: 'HTTP_422' }
        );
      }

      if (response.status >= 500) {
        throw new ApiError(
          serverDetail ||
            `Prediction server encountered an internal error (HTTP ${response.status}). Please try again shortly.`,
          { status: response.status, code: 'HTTP_5XX' }
        );
      }

      throw new ApiError(
        serverDetail || `Unexpected server response (HTTP ${response.status}).`,
        { status: response.status, code: 'HTTP_ERROR' }
      );
    }

    let data;
    try {
      data = await response.json();
    } catch {
      throw new ApiError('Received an invalid JSON response from the prediction server.', {
        status: response.status,
        code: 'INVALID_JSON',
      });
    }

    const rawMarks = data?.[RESPONSE_MARKS_KEY];
    const numericMarks = Number(rawMarks);

    if (rawMarks === undefined || rawMarks === null || !Number.isFinite(numericMarks)) {
      throw new ApiError(
        `Response did not include a valid numeric "${RESPONSE_MARKS_KEY}" value.`,
        { status: response.status, code: 'INVALID_PAYLOAD' }
      );
    }

    return {
      studyHours: hours,
      marks: numericMarks,
      rawResponse: data,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error?.name === 'AbortError') {
      throw new ApiError(
        'Request timed out after 65 seconds while waiting for the Render server to wake up. Please try again.',
        { code: 'TIMEOUT_ERROR' }
      );
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new ApiError(
        'You appear to be offline. Check your internet connection and try again.',
        { code: 'OFFLINE_ERROR' }
      );
    }

    throw new ApiError(
      `Could not reach ${API_BASE_URL}${PREDICT_ENDPOINT}. This is usually a CORS policy block (FastAPI CORSMiddleware must allow your frontend origin) or a temporary network outage.`,
      { code: 'NETWORK_OR_CORS_ERROR' }
    );
  } finally {
    if (slowTimerId) clearTimeout(slowTimerId);
    if (timeoutId) clearTimeout(timeoutId);
  }
}
