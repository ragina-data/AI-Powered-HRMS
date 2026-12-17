
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import {
  getMyLeaveRequests,
  getAuthorizedLeaveRequests,
  getMyLeaveBalances,
} from "../../services/leaveService";

import { getEmployees } from "../../services/employeeService";

function LeaveManagement() {
  const user = useSelector((state) => state.auth.user);

  const roles = user?.roles || [];
  const isManager = roles.includes("manager");
  const isHR = roles.includes("hr");
  const isAdmin = roles.includes("admin");

  const canViewAllRequests = isManager || isHR || isAdmin;

  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLeaveData = async () => {
      try {
        setLoading(true);
        setError("");

        const [requests, balances] = await Promise.all([
          canViewAllRequests
            ? getAuthorizedLeaveRequests()
            : getMyLeaveRequests(),
          getMyLeaveBalances(),
        ]);

        setLeaveRequests(requests);
        setLeaveBalances(balances);

        if (canViewAllRequests) {
          const employeeResponse = await getEmployees({
            skip: 0,
            limit: 100,
          });

          setEmployees(employeeResponse.items || []);
        }
      } catch (err) {
        console.error("Leave data loading error:", err);

        setError(
          err.response?.data?.detail ||
            "Unable to load leave management data."
        );
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadLeaveData();
    }
  }, [user, canViewAllRequests]);

  const getEmployeeName = (employeeId) => {
    const employee = employees.find(
      (item) => item.employee_id === employeeId
    );

    return employee?.full_name || `Employee #${employeeId}`;
  };

  if (loading) {
    return <p>Loading leave management...</p>;
  }

  return (
    <div className="leave-management">
      <h2>Leave Management</h2>

      <p>Manage leave applications, balances, and approvals.</p>

      {error && <p className="error-message">{error}</p>}

      <section>
        <h3>My Leave Balances</h3>

        {leaveBalances.length === 0 ? (
          <p>No leave balances available.</p>
        ) : (
          <div>
            {leaveBalances.map((balance) => (
              <div key={balance.leave_balance_id}>
                <h4>{balance.leave_type}</h4>
                <p>Entitlement: {balance.entitlement_days}</p>
                <p>Used: {balance.used_days}</p>
                <p>Available: {balance.available_days}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h3>
          {canViewAllRequests
            ? "Employee Leave Requests"
            : "My Leave Requests"}
        </h3>

        {leaveRequests.length === 0 ? (
          <p>No leave requests found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                {canViewAllRequests && <th>Employee</th>}
                <th>Leave Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Days</th>
                <th>Status</th>
                <th>Approved / Rejected By</th>
              </tr>
            </thead>

            <tbody>
              {leaveRequests.map((request) => (
                <tr key={request.leave_request_id}>
                  {canViewAllRequests && (
                    <td>{getEmployeeName(request.employee_id)}</td>
                  )}
                  <td>{request.leave_type}</td>
                  <td>{request.start_date}</td>
                  <td>{request.end_date}</td>
                  <td>{request.days_requested}</td>
                  <td>
                  <span className={`leave-status ${request.status?.toLowerCase()}`}>
                    {request.status}
                  </span>
                </td>
                <td>
                  {request.approver_name || "—"}
                </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default LeaveManagement;
