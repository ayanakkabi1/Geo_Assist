export async function requestApi(path, token, options = {}) {
  if (!token) {
    throw new Error('Votre session a expiré. Veuillez vous reconnecter.');
  }

  const response = await fetch(path, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || 'La requête a échoué.');
    error.status = response.status;
    error.details = result.details ?? null;
    throw error;
  }
  return result;
}
