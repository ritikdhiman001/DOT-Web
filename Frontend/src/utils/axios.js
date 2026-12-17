import axios from "axios";
import { apiBaseUrl } from "@/utils/common";

// Common Axios instance
const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

// Automatic Access Token Refresh
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/refresh-token") &&
      !originalRequest.url?.includes("/login") &&
      !originalRequest.url?.includes("/logout")
    ) {
      originalRequest._retry = true;

      try {
        // Request a new Access Token using Refresh Token cookie
        await axios.post(
          `${apiBaseUrl}/api/refresh-token`,
          {},
          {
            withCredentials: true,
          },
        );

        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        console.error("Session Expired:", refreshError);
        window.dispatchEvent(new Event("auth:session-expired"));

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
