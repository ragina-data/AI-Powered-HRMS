
import api from "./api";

// Retrieve active departments for the employee registration form.
export const getActiveDepartments = async () => {
  const response = await api.get("/employees/departments/active");
  return response.data;
};

// Create a new employee profile.
export const createEmployee = async (employeeData) => {
  const response = await api.post("/employees/", employeeData);
  return response.data;
};
// Retrieve employees with optional search and filters.
export const getEmployees = async (params = {}) => {
  const response = await api.get("/employees/", {
    params,
  });

  return response.data;
};
export const updateEmployee = async (employeeId, employeeData) => {
  const response = await api.patch(
    `/employees/${employeeId}`,
    employeeData
  );

  return response.data;
};

// Create a login account for an existing employee.
export const createEmployeeAccount = async (accountData) => {
  const response = await api.post(
    "/users/employee-accounts",
    accountData
  );

  return response.data;
};

// Retrieve the authenticated employee's own profile.
export const getMyEmployeeProfile = async () => {
  const response = await api.get("/employees/me");
  return response.data;
};
