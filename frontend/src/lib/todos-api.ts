// URL del backend API
// En Docker SSR: usa SSR_API_BASE_URL (http://backend:3000)
// En cliente/navegador: usa VITE_API_BASE_URL (http://localhost:3000)
const BASE_URL = (() => {
  // En servidor (SSR en Docker), usar la URL interna
  if (typeof window === "undefined") {
    // Intentar obtener de variables de entorno de servidor
    const ssrUrl = process.env.SSR_API_BASE_URL;
    if (ssrUrl) return ssrUrl;
  }
  // En cliente o fallback, usar la URL de Vite
  return (
    import.meta.env.VITE_API_BASE_URL ??
    "http://localhost:3000"
  );
})();

export type Todo = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ListParams = {
  status?: "pending" | "completed";
  search?: string;
  orderBy?: "createdAt_asc" | "createdAt_desc";
  page?: number;
  limit?: number;
};

export type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type ListResult = {
  items: Todo[];
  pagination: Pagination | null;
};

type Envelope<T> =
  | { success: true; data: T; pagination?: Pagination }
  | { success: false; error: { message: string; details?: unknown } };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 204) return undefined as T;

  const json = (await res.json()) as Envelope<T>;
  if (!res.ok || !json.success) {
    const msg =
      (!json.success && json.error?.message) || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return json.data;
}

async function requestList(
  path: string,
  page = 1,
  limit = 5,
): Promise<ListResult> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  });
  const json = (await res.json()) as Envelope<Todo[]>;
  if (!res.ok || !json.success) {
    const msg =
      (!json.success && json.error?.message) || `Request failed (${res.status})`;
    throw new Error(msg);
  }

  if (json.pagination) {
    return { items: json.data, pagination: json.pagination };
  }

  // Fallback: si el backend no devuelve metadata de paginación,
  // asumimos que no pagina y paginamos localmente con los datos recibidos.
  const total = json.data.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const hasNext = safePage < totalPages;
  const hasPrev = safePage > 1;
  const items = json.data.slice((safePage - 1) * limit, safePage * limit);
  return {
    items,
    pagination: { total, page: safePage, limit, totalPages, hasNext, hasPrev },
  };
}

export function listTodos(params: ListParams = {}): Promise<ListResult> {
  const qs = new URLSearchParams();
  if (params.status) qs.set("status", params.status);
  if (params.search) qs.set("search", params.search);
  if (params.orderBy) qs.set("orderBy", params.orderBy);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const q = qs.toString();
  return requestList(`/api/todos${q ? `?${q}` : ""}`, params.page, params.limit);
}

export function createTodo(input: { title: string; description?: string }) {
  return request<Todo>("/api/todos", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateTodo(
  id: string,
  input: { title?: string; description?: string; completed?: boolean },
) {
  return request<Todo>(`/api/todos/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteTodo(id: string) {
  return request<void>(`/api/todos/${id}`, { method: "DELETE" });
}