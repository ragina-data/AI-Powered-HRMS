
import { useEffect, useState } from "react";
import {
  createEmployee,
  updateEmployee,
  getActiveDepartments,
  getEmployees,
  createEmployeeAccount,
} from "../../services/employeeService";
import "../../styles/EmployeeManagement.css";

function EmployeeManagement() {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalEmployees, setTotalEmployees] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [accountEmployee, setAccountEmployee] = useState(null);
  const [initialPassword, setInitialPassword] = useState("");
  const [accountLoading, setAccountLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    department_id: "",
    job_title: "",
    hire_date: "",
    manager_employee_id: "",
  });

  const totalPages = Math.max(
    1,
    Math.ceil(totalEmployees / pageSize)
  );

  // Load employees with search, department filter and pagination
  const loadEmployees = async (
    searchValue = search,
    page = currentPage,
    departmentValue = selectedDepartment
  ) => {
    try {
      setLoadingEmployees(true);
      setError("");

      const data = await getEmployees({
        skip: (page - 1) * pageSize,
        limit: pageSize,
        search: searchValue || undefined,
        department_id: departmentValue
          ? Number(departmentValue)
          : undefined,
      });

      setEmployees(data.items || []);
      setTotalEmployees(data.total || 0);
      setCurrentPage(page);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load employees."
      );
    } finally {
      setLoadingEmployees(false);
    }
  };

  // Load departments when the page opens
  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const data = await getActiveDepartments();
        setDepartments(data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load departments."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDepartments();
  }, []);

  // Automatically load employees when search or department changes
  useEffect(() => {
    const timer = setTimeout(() => {
      loadEmployees(search, 1, selectedDepartment);
    }, 400);

    return () => clearTimeout(timer);
  }, [search, selectedDepartment]);

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Reset employee form
  const resetForm = () => {
    setFormData({
      full_name: "",
      email: "",
      department_id: "",
      job_title: "",
      hire_date: "",
      manager_employee_id: "",
    });

    setEditingEmployeeId(null);
  };

  // Open a fresh employee registration form
  const handleAddEmployee = () => {
    resetForm();
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Open employee form for editing
  const handleEditEmployee = (employee) => {
    setEditingEmployeeId(employee.employee_id);

    setFormData({
      full_name: employee.full_name || "",
      email: employee.email || "",
      department_id: employee.department_id
        ? String(employee.department_id)
        : "",
      job_title: employee.job_title || "",
      hire_date: employee.hire_date
        ? String(employee.hire_date).slice(0, 10)
        : "",
      manager_employee_id: employee.manager_employee_id
        ? String(employee.manager_employee_id)
        : "",
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Close or cancel the form
  const handleCancelForm = () => {
    resetForm();
    setShowForm(false);
    setError("");
  };

  // Clear search and department filter
  const handleClearSearch = () => {
    setSearch("");
    setSelectedDepartment("");
    setError("");
  };

  // Create or update employee
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const employeeData = {
        ...formData,
        department_id: Number(formData.department_id),
        manager_employee_id: formData.manager_employee_id
          ? Number(formData.manager_employee_id)
          : null,
      };

      let savedEmployee;

      // UPDATE existing employee
      if (editingEmployeeId !== null) {
        console.log(
          "Updating employee ID:",
          editingEmployeeId
        );

        savedEmployee = await updateEmployee(
          editingEmployeeId,
          employeeData
        );

        setSuccess(
          `Employee ${savedEmployee.employee_code} updated successfully.`
        );
      } else {
        // CREATE new employee
        console.log("Creating new employee");

        savedEmployee = await createEmployee(employeeData);

        setSuccess(
          `Employee ${savedEmployee.employee_code} created successfully.`
        );
      }

      // Reset form only after successful save
      resetForm();
      setShowForm(false);

      // Reload employee directory
      await loadEmployees(search, 1, selectedDepartment);

    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to save employee. Please check the entered information."
      );
    } finally {
      setSaving(false);
    }
  };
  const handleCreateAccount = async (employee) => {
  if (!initialPassword.trim()) {
    alert("Please enter an initial password.");
    return;
  }

  try {
    setAccountLoading(true);

    await createEmployeeAccount({
      employee_id: employee.employee_id,
      initial_password: initialPassword,
    });

    alert(`Login account created successfully for ${employee.full_name}.`);

    setAccountEmployee(null);
    setInitialPassword("");

    await loadEmployees();
  } catch (error) {
    alert(
      error.response?.data?.detail ||
      "Unable to create login account."
    );
  } finally {
    setAccountLoading(false);
  }
};
  return (
    <div className="employee-management">

      {/* Page Header */}
      <div className="employee-page-header">
        <div>
          <h2>Employee Management</h2>
          <p>
            Manage your workforce, employee records and information.
          </p>
        </div>

        <button
          type="button"
          className="add-employee-btn"
          onClick={handleAddEmployee}
        >
          <span>+</span> Add Employee
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="employee-alert employee-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="employee-alert employee-alert-success">
          {success}
        </div>
      )}

      {/* Summary */}
      <div className="employee-summary-grid">

        <div className="employee-summary-card">
          <div className="summary-icon total-icon">♙</div>
          <div>
            <p>Total Employees</p>
            <h3>{totalEmployees}</h3>
            <span>Registered employee profiles</span>
          </div>
        </div>

        <div className="employee-summary-card">
          <div className="summary-icon page-icon">▤</div>
          <div>
            <p>Current Page</p>
            <h3>{employees.length}</h3>
            <span>Employees displayed</span>
          </div>
        </div>

        <div className="employee-summary-card">
          <div className="summary-icon department-icon">▦</div>
          <div>
            <p>Departments</p>
            <h3>{departments.length}</h3>
            <span>Active departments</span>
          </div>
        </div>

      </div>

      {/* Employee Registration / Edit Form */}
      {showForm && (
        <div className="employee-form-card">

          <div className="employee-section-header">
            <div>
              <h3>
                {editingEmployeeId !== null
                  ? "Edit Employee"
                  : "Register New Employee"}
              </h3>

              <p>
                {editingEmployeeId !== null
                  ? "Update the employee's information."
                  : "Enter the employee's basic information."}
              </p>
            </div>

            <button
              type="button"
              className="close-form-btn"
              onClick={handleCancelForm}
            >
              ✕
            </button>
          </div>

          <form
            className="employee-registration-form"
            onSubmit={handleSubmit}
          >

            <div className="employee-form-grid">

              <div className="employee-form-field">
                <label>Full Name *</label>
                <input
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                  minLength={2}
                  maxLength={150}
                />
              </div>

              <div className="employee-form-field">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  required
                />
              </div>

              <div className="employee-form-field">
                <label>Department *</label>
                <select
                  name="department_id"
                  value={formData.department_id}
                  onChange={handleChange}
                  required
                  disabled={loading}
                >
                  <option value="">
                    {loading
                      ? "Loading departments..."
                      : "Select department"}
                  </option>

                  {departments.map((department) => (
                    <option
                      key={department.department_id}
                      value={department.department_id}
                    >
                      {department.department_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="employee-form-field">
                <label>Job Title *</label>
                <input
                  name="job_title"
                  value={formData.job_title}
                  onChange={handleChange}
                  placeholder="Enter job title"
                  required
                  minLength={2}
                  maxLength={100}
                />
              </div>

              <div className="employee-form-field">
                <label>Hire Date *</label>
                <input
                  type="date"
                  name="hire_date"
                  value={formData.hire_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="employee-form-field">
                <label>Manager Employee ID</label>
                <input
                  type="number"
                  name="manager_employee_id"
                  value={formData.manager_employee_id}
                  onChange={handleChange}
                  min="1"
                  placeholder="Optional"
                />
              </div>

            </div>

            {/* Form Actions */}
            <div className="employee-form-actions">

              <button
                type="button"
                className="cancel-employee-btn"
                onClick={handleCancelForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-employee-btn"
                disabled={saving || loading}
              >
                {saving
                  ? editingEmployeeId !== null
                    ? "Updating..."
                    : "Creating..."
                  : editingEmployeeId !== null
                    ? "Update Employee"
                    : "Create Employee"}
              </button>

            </div>

          </form>
        </div>
      )}
      {accountEmployee && (
        <div className="employee-form-card">
          <div className="employee-section-header">
            <div>
              <h3>Create Login Account</h3>
              <p>
                Create login credentials for {accountEmployee.full_name}.
              </p>
            </div>

            <button
              type="button"
              className="close-form-btn"
              onClick={() => {
                setAccountEmployee(null);
                setInitialPassword("");
              }}
            >
              ✕
            </button>
          </div>

          <div className="employee-form-grid">
            <div className="employee-form-field">
              <label>Employee Email</label>
              <input
                value={accountEmployee.email}
                disabled
              />
            </div>

            <div className="employee-form-field">
              <label>Initial Password *</label>
              <input
                type="password"
                value={initialPassword}
                onChange={(e) => setInitialPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />

              {initialPassword.length > 0 && initialPassword.length < 8 && (
                <small style={{ color: "red" }}>
                  Password must contain at least 8 characters.
                </small>
              )}
            </div>
          </div>

          <div className="employee-form-actions">
            <button
              type="button"
              className="cancel-employee-btn"
              onClick={() => {
                setAccountEmployee(null);
                setInitialPassword("");
              }}
              disabled={accountLoading}
            >
              Cancel
            </button>

            <button
              type="button"
              className="save-employee-btn"
              onClick={() => handleCreateAccount(accountEmployee)}
              disabled={
                accountLoading ||
                initialPassword.trim().length < 8
              }
            >
              {accountLoading ? "Creating..." : "Create Login Account"}
            </button>
          </div>
        </div>
      )}
      {/* Employee Directory */}
      <div className="employee-directory-card">

        <div className="employee-section-header">
          <div>
            <h3>Employee Directory</h3>
            <p>View and search registered employees.</p>
          </div>

          <span className="employee-count-badge">
            {totalEmployees} Employees
          </span>
        </div>

        {/* Search and Department Filter */}
        <div className="employee-search-bar">

          <div className="employee-search-input">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search by employee name, email or code..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="employee-department-filter"
            value={selectedDepartment}
            onChange={(event) => {
              setSelectedDepartment(event.target.value);
            }}
          >
            <option value="">All Departments</option>

            {departments.map((department) => (
              <option
                key={department.department_id}
                value={department.department_id}
              >
                {department.department_name}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="clear-search-btn"
            onClick={handleClearSearch}
          >
            Clear
          </button>

        </div>

        {/* Employee Table */}
        <div className="employee-table-wrapper">
          <table className="employee-table">

            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>EMPLOYEE CODE</th>
                <th>DEPARTMENT</th>
                <th>JOB TITLE</th>
                <th>HIRE DATE</th>
                <th>STATUS</th>
                <th>LOGIN ACCOUNT</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loadingEmployees ? (
                <tr>
                  <td
                    colSpan="8"
                    className="employee-table-message"
                  >
                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="employee-table-message"
                  >
                    No employees found.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee.employee_id}>

                    <td>
                      <div className="employee-identity">

                        <div className="employee-avatar">
                          {employee.full_name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{employee.full_name}</strong>
                          <span>{employee.email}</span>
                        </div>

                      </div>
                    </td>

                    <td>
                      <span className="employee-code">
                        {employee.employee_code}
                      </span>
                    </td>

                    <td>
                      {employee.department || "—"}
                    </td>

                    <td>
                      {employee.job_title}
                    </td>

                    <td>
                      {employee.hire_date}
                    </td>

                    <td>
                      <span
                        className={`employee-status ${
                          employee.is_active ? "active" : "inactive"
                        }`}
                      >
                        <span className="status-dot"></span>
                        {employee.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                   <td>
                      {!employee.has_login_account ? (
                        employee.is_active ? (
                          <button
                            type="button"
                            className="edit-employee-btn"
                            onClick={() => {
                              setAccountEmployee(employee);
                              setInitialPassword("");
                            }}
                          >
                            Create Account
                          </button>
                        ) : (
                          <span className="employee-status inactive">
                            Employee Inactive
                          </span>
                        )
                      ) : employee.login_account_active ? (
                        <span className="employee-status active">
                          Account Active
                        </span>
                      ) : (
                        <span className="employee-status inactive">
                          Account Inactive
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="edit-employee-btn"
                        onClick={() => handleEditEmployee(employee)}
                      >
                        Edit
                      </button>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="employee-pagination">

          <p>
            Showing{" "}
            {totalEmployees === 0
              ? 0
              : (currentPage - 1) * pageSize + 1}
            {" - "}
            {Math.min(currentPage * pageSize, totalEmployees)}
            {" of "}
            {totalEmployees} employees
          </p>

          <div className="pagination-buttons">

            <button
              type="button"
              disabled={currentPage === 1 || loadingEmployees}
              onClick={() =>
                loadEmployees(
                  search,
                  currentPage - 1,
                  selectedDepartment
                )
              }
            >
              Previous
            </button>

            <span>
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={
                currentPage >= totalPages || loadingEmployees
              }
              onClick={() =>
                loadEmployees(
                  search,
                  currentPage + 1,
                  selectedDepartment
                )
              }
            >
              Next
            </button>

          </div>
        </div>

      </div>
    </div>
  );
}

export default EmployeeManagement;
