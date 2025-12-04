// lib/api.ts
interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const apiRequest = async <T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(data.message || 'Request failed', response.status);
    }

    return { data };
  } catch (error) {
    console.error('API request error:', error);
    if (error instanceof ApiError) {
      return { error: error.message };
    }
    return { error: 'Network error or server unavailable' };
  }
};

// Specific API methods
export const authApi = {
  login: (email: string, password: string) => 
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};

export const ticketsApi = {
  getAll: () => apiRequest('/tickets/all'),
  create: (title: string, description: string, userId: string) => 
    apiRequest('/tickets', {
      method: 'POST',
      body: JSON.stringify({ title, description, userId }),
    }),
  assignManager: (ticketId: string, managerId: string) => 
    apiRequest(`/tickets/${ticketId}/assign-manager`, {
      method: 'PATCH',
      body: JSON.stringify({ managerId }),
    }),
  assignAgent: (ticketId: string, agentId: string) => 
    apiRequest(`/tickets/${ticketId}/assign-agent`, {
      method: 'PATCH',
      body: JSON.stringify({ agentId }),
    }),
  updateStatus: (ticketId: string, status: string) => 
    apiRequest(`/tickets/${ticketId}/update`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  addComment: (ticketId: string, userId: string, content: string) => 
    apiRequest(`/tickets/${ticketId}/comment`, {
      method: 'POST',
      body: JSON.stringify({ userId, content }),
    }),
  getForManager: (managerId: string) => 
    apiRequest(`/tickets/assigned-to-manager/${managerId}`),
  getForAgent: (agentId: string) => 
    apiRequest(`/tickets/assigned-to-agent/${agentId}`),
};

export const usersApi = {
  create: (name: string, email: string, password: string, role: string) =>
    apiRequest('/users/create', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    }),
};