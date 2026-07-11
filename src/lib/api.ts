export const authAPI = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || "projet-backend-production.up.railway.app",

  async request(path: string, opts: RequestInit = {}) {
    const url = `${this.baseUrl}${path}`;
    const token = typeof window !== 'undefined' ? localStorage.getItem('kanda_token') : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(opts.headers || {}),
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(url, {
      mode: 'cors',
      credentials: 'include',
      headers,
      ...opts,
    });
    if (!res.ok) {
      let body: any = null;
      try { body = await res.json(); } catch (e) { /* ignore */ }
      const message = body?.message || res.statusText || 'Erreur réseau';
      const err: any = new Error(message);
      err.status = res.status;
      throw err;
    }
    return res.json();
  },

  async login({ email, password }: { email: string; password: string }) {
    return this.request('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async register(payload: any) {
    return this.request('/api/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async logout() {
    return this.request('/api/logout', { method: 'POST' });
  }

  ,
async createAppointment(id: string, payload: { scheduledAt: string; note?: string }) {
    // if id looks like a signalement id (starts with SIG-), use signalement route, else use patient route
    if (id.startsWith && id.startsWith('SIG-')) {
      return this.request(`/api/signalements/${id}/appointments`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return this.request(`/api/patients/${id}/appointments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getAppointments(id: string) {
    if (id.startsWith && id.startsWith('SIG-')) {
      return this.request(`/api/signalements/${id}/appointments`);
    }
    return this.request(`/api/patients/${id}/appointments`);
  }
};
