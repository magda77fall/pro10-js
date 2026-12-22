export class AdminItemService {
  constructor(apiUrl) {
    this.apiUrl = apiUrl;
  }

  async request(path, options = {}) {
    const response = await fetch(`${this.apiUrl}${path}`, {
      ...options,
      cache: "no-store",
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...options.headers,
      },
    });

    const responseText = response.status === 204 ? "" : await response.text();
    let result = null;
    if (responseText) {
      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error("Сервер вернул некорректный ответ.");
      }
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return result;
  }

  getItems() {
    return this.request("/items");
  }

  getItem(id) {
    return this.request(`/items/${encodeURIComponent(id)}`);
  }

  addItem(item) {
    return this.request("/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
  }

  editItem(id, item) {
    return this.request(`/items/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
  }

  removeItem(id) {
    return this.request(`/items/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }
}
