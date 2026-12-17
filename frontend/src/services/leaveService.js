
import api from "./api";

// Get the logged-in employee's leave requests
export const getMyLeaveRequests = async () => {
  const response = await api.get("/leaves/requests/me");
  return response.data;
};

// Get leave requests within the user's authorized scope
// Manager: own and direct reports
// HR/Admin: all employees
export const getAuthorizedLeaveRequests = async () => {
  const response = await api.get("/leaves/requests");
  return response.data;
};

// Get the logged-in employee's leave balances
export const getMyLeaveBalances = async () => {
  const response = await api.get("/leaves/balances/me");
  return response.data;
};

// Submit a new leave request
export const submitLeaveRequest = async (leaveData) => {
  const response = await api.post("/leaves/requests", leaveData);
  return response.data;
};

// Approve or reject a leave request
export const decideLeaveRequest = async (leaveRequestId, decisionData) => {
  const response = await api.patch(
    `/leaves/requests/${leaveRequestId}/decision`,
    decisionData
  );

  return response.data;
};
