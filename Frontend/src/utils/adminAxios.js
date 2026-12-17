import axios from "axios";
import { apiBaseUrl } from "@/utils/common";

const adminApi = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

// Automatic Admin Access Token Refresh
adminApi.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/admin/refresh-token") &&
      !originalRequest.url?.includes("/admin/login") &&
      !originalRequest.url?.includes("/admin/logout")
    ) {
      originalRequest._retry = true;

      try {
        await axios.post(
          `${apiBaseUrl}/api/admin/refresh-token`,
          {},
          {
            withCredentials: true,
          },
        );

        return adminApi(originalRequest);
      } catch (refreshError) {
        console.error(
          "Admin Session Expired:",
          refreshError.response?.data || refreshError.message,
        );

        window.dispatchEvent(new Event("admin:session-expired"));

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default adminApi;
