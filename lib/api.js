// Authentication API calls
export const registerUser = async (userData) => {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return response.json();
};

export const loginUser = async (credentials) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  return response.json();
};

// Applications API calls
export const fetchApplications = async (userId) => {
  const response = await fetch(`/api/applications?userId=${userId}`);
  return response.json();
};

export const fetchApplication = async (id) => {
  const response = await fetch(`/api/applications/${id}`);
  return response.json();
};

export const submitApplication = async (appData) => {
  const response = await fetch('/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(appData),
  });
  return response.json();
};

export const updateApplication = async (id, updates) => {
  const response = await fetch(`/api/applications/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  return response.json();
};

// Permits API calls
export const fetchPermits = async () => {
  const response = await fetch('/api/permits');
  return response.json();
};

// Contact API calls
export const submitContact = async (contactData) => {
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(contactData),
  });
  return response.json();
};

// Password reset
export const forgotPassword = async (data) => {
  const response = await fetch('/api/auth/forgot', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
};

export const resetPassword = async (data) => {
  const response = await fetch('/api/auth/reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
};

// Dev utility: promote a user to staff
export const promoteUserToStaff = async (email) => {
  const response = await fetch('/api/users/promote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return response.json();
};
