const API_URL = "http://localhost:3000";

const request = async (path, options = {}) => {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options
    });
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return response.status === 204 ? null : await response.json();
  } catch (error) {
    console.error(error);
    throw new Error("Unable to reach JSON Server. Confirm it is running on http://localhost:3000.");
  }
};

export const api = {
  getUsers: async () => {
    try {
      return await request("/users");
    } catch (error) {
      throw error;
    }
  },
  createUser: async (user) => {
    try {
      return await request("/users", { method: "POST", body: JSON.stringify(user) });
    } catch (error) {
      throw error;
    }
  },
  updateUser: async (id, patch) => {
    try {
      return await request(`/users/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
    } catch (error) {
      throw error;
    }
  },
  getCategories: async () => {
    try {
      return await request("/categories");
    } catch (error) {
      throw error;
    }
  },
  getHabits: async (userId) => {
    try {
      return await request(`/habits?userId=${encodeURIComponent(userId)}&_sort=createdDate&_order=desc`);
    } catch (error) {
      throw error;
    }
  },
  createHabit: async (habit) => {
    try {
      return await request("/habits", { method: "POST", body: JSON.stringify(habit) });
    } catch (error) {
      throw error;
    }
  },
  updateHabit: async (id, patch) => {
    try {
      return await request(`/habits/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
    } catch (error) {
      throw error;
    }
  },
  deleteHabit: async (id) => {
    try {
      return await request(`/habits/${id}`, { method: "DELETE" });
    } catch (error) {
      throw error;
    }
  }
};
