import { auth } from './firebase/client';

export async function authorizedApiFetch(
  input: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    workspaceId?: string;
    body?: Record<string, unknown>;
  } = {}
): Promise<Response> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Authentication required. Please sign in to continue.');
  }

  const idToken = await currentUser.getIdToken();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${idToken}`,
  };

  if (options.workspaceId) {
    headers['X-Workspace-Id'] = options.workspaceId;
  }

  const init: RequestInit = {
    method: options.method || 'POST',
    headers,
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify({
      ...options.body,
      ...(options.workspaceId ? { workspaceId: options.workspaceId } : {}),
    });
  }

  return fetch(input, init);
}
