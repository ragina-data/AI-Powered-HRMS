import api from "./api";

// Change the authenticated user's password.
export const changePassword = async (passwordData) => {
  const response = await api.post(
    "/auth/change-password",
    passwordData
  );

  return response.data;
};
