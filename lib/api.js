// Authentication API calls
async function parseJsonResponse(response) {
  const text = await response.text();
  if (!response.ok) {
    try {
      const json = JSON.parse(text);
      throw new Error(`Request failed ${response.status}: ${JSON.stringify(json)}`);
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error(`Request failed ${response.status}: ${text}`);
      }
      throw error;
    }
  }

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON response: ${text}`);
  }
}

export const registerUser = async (userData) => {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return await parseJsonResponse(response);
};

export const loginUser = async (credentials) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  return await parseJsonResponse(response);
};

// Applications API calls
export const fetchApplications = async (userId) => {
  const response = await fetch(`/api/applications?userId=${userId}`);
  return await parseJsonResponse(response);
};

export const fetchApplication = async (id) => {
  if (!id) {
    throw new Error('Application ID is required');
  }
  const response = await fetch(`/api/applications/${encodeURIComponent(id)}`);
  return await parseJsonResponse(response);
};

export const submitApplication = async (appData) => {
  const response = await fetch('/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(appData),
  });
  return await parseJsonResponse(response);
};

export const updateApplication = async (id, updates) => {
  const response = await fetch(`/api/applications/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  return await parseJsonResponse(response);
};

// Permits API calls
export const fetchPermits = async () => {
  const response = await fetch('/api/permits', { cache: 'no-store' });
  return await parseJsonResponse(response);
};

export const createPermit = async (permitData) => {
  const response = await fetch('/api/permits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(permitData),
  });
  return await parseJsonResponse(response);
};

export const updatePermit = async (permitData) => {
  const response = await fetch('/api/permits', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(permitData),
  });
  return await parseJsonResponse(response);
};

export const deletePermit = async (id) => {
  const response = await fetch(`/api/permits?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    cache: 'no-store',
  });
  return await parseJsonResponse(response);
};

// Contact API calls
export const submitContact = async (contactData) => {
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(contactData),
  });
  return await parseJsonResponse(response);
};

// Password reset
export const forgotPassword = async (data) => {
  const response = await fetch('/api/auth/forgot', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return await parseJsonResponse(response);
};

export const resetPassword = async (data) => {
  const response = await fetch('/api/auth/reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return await parseJsonResponse(response);
};

// Dev utility: promote a user to staff
export const promoteUserToStaff = async (email) => {
  const response = await fetch('/api/users/promote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return await parseJsonResponse(response);
};

export { parseJsonResponse };
