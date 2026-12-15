
import { useEffect, useState } from "react";
import {
  createHRPolicy,
  uploadHRPolicyDocument,
  getHRPolicies,
  submitHRPolicyForReview,
  approveHRPolicy,
  publishHRPolicy,
} from "../../services/hrPolicyService";

// Remove the generated storage ID from filenames for display.
const getDisplayFileName = (fileName) => {
  if (!fileName) return "No document uploaded";

  return fileName.replace(/^[a-f0-9]{32}_/i, "");
};

function HRPolicies() {
  const [form, setForm] = useState({
    policy_code: "",
    policy_title: "",
    category: "",
    description: "",
    version_label: "1.0",
    change_summary: "Initial policy version",
  });

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [createdPolicy, setCreatedPolicy] = useState(null);

  const [policies, setPolicies] = useState([]);
  const [loadingPolicies, setLoadingPolicies] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [effectiveDates, setEffectiveDates] = useState({});

  const loadPolicies = async () => {
    setLoadingPolicies(true);

    try {
      const data = await getHRPolicies();
      setPolicies(data);
    } catch (err) {
      console.error("Load HR policies error:", err);
      setError(
        err.response?.data?.detail || "Unable to load HR policies."
      );
    } finally {
      setLoadingPolicies(false);
    }
  };

  useEffect(() => {
    loadPolicies();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const policy = await createHRPolicy(form);
      let result = null;

      if (file) {
        result = await uploadHRPolicyDocument(
          policy.policy_version_id,
          file
        );
      }

      setCreatedPolicy({
        policy_id: policy.policy_id,
        policy_version_id: policy.policy_version_id,
        policy_code: policy.policy_code,
        policy_title: policy.policy_title,
        category: policy.category,
        version_label: policy.version_label,
        status: result?.status || policy.status || "draft",
        chunks_created: result?.chunks_created || 0,
        source_file_name:
          result?.source_file_name || file?.name || null,
      });

      setMessage(
        result
          ? `Policy created and document uploaded successfully. ${result.chunks_created} text chunks created.`
          : "Policy created successfully."
      );

      setForm({
        policy_code: "",
        policy_title: "",
        category: "",
        description: "",
        version_label: "1.0",
        change_summary: "Initial policy version",
      });

      setFile(null);
      e.target.reset();

      await loadPolicies();
    } catch (err) {
      console.error("HR policy error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to create or upload the HR policy."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePolicyAction = async (
    policyVersionId,
    action,
    callback
  ) => {
    setActionLoading(`${policyVersionId}-${action}`);
    setMessage("");
    setError("");

    try {
      await callback();

      setMessage(`Policy ${action} completed successfully.`);
      await loadPolicies();
    } catch (err) {
      console.error(`Policy ${action} error:`, err);
      setError(
        err.response?.data?.detail ||
        `Unable to ${action} the policy.`
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleSubmitForReview = (versionId) => {
    handlePolicyAction(
      versionId,
      "submission",
      () => submitHRPolicyForReview(versionId)
    );
  };

  const handleApprove = (versionId) => {
    if (!window.confirm("Are you sure you want to approve this policy?")) {
      return;
    }

    handlePolicyAction(
      versionId,
      "approval",
      () => approveHRPolicy(versionId)
    );
  };

  const handlePublish = (versionId) => {
    const dates = effectiveDates[versionId] || {};

    if (!dates.effectiveFrom) {
      setError("Please select an effective-from date before publishing.");
      return;
    }

    if (
      dates.effectiveTo &&
      dates.effectiveTo < dates.effectiveFrom
    ) {
      setError(
        "Effective-to date cannot be earlier than effective-from date."
      );
      return;
    }

    if (!window.confirm("Are you sure you want to publish this policy?")) {
      return;
    }

    handlePolicyAction(
      versionId,
      "publication",
      () =>
        publishHRPolicy(
          versionId,
          dates.effectiveFrom,
          dates.effectiveTo || null
        )
    );
  };

  const updateEffectiveDate = (versionId, field, value) => {
    setEffectiveDates((previous) => ({
      ...previous,
      [versionId]: {
        ...previous[versionId],
        [field]: value,
      },
    }));
  };

  const totalPolicies = policies.length;

  const publishedPolicies = policies.reduce(
    (count, policy) =>
      count +
      (policy.versions || []).filter(
        (version) => version.status === "published"
      ).length,
    0
  );

  const draftPolicies = policies.reduce(
    (count, policy) =>
      count +
      (policy.versions || []).filter(
        (version) => version.status === "draft"
      ).length,
    0
  );

  const pendingPolicies = policies.reduce(
    (count, policy) =>
      count +
      (policy.versions || []).filter(
        (version) => version.status === "pending_review"
      ).length,
    0
  );

  return (
    <div className="hr-policies-page">
      <div className="hr-page-header">
        <div>
          <h2>HR Policy Management</h2>
          <p>
            Create, upload, review and publish your organization's HR policies.
          </p>
        </div>
        <span className="hr-page-label">ADMINISTRATION</span>
      </div>

      {/* Policy Statistics */}
      <div className="policy-stats">
        <div className="policy-stat-card">
          <span>Total Policies</span>
          <h3>{totalPolicies}</h3>
        </div>

        <div className="policy-stat-card">
          <span>Published Versions</span>
          <h3>{publishedPolicies}</h3>
        </div>

        <div className="policy-stat-card">
          <span>Draft Versions</span>
          <h3>{draftPolicies}</h3>
        </div>

        <div className="policy-stat-card">
          <span>Pending Review</span>
          <h3>{pendingPolicies}</h3>
        </div>
      </div>

      {/* Create Policy */}
      <section className="policy-section">
        <div className="policy-section-header">
          <div>
            <h3>Create New Policy</h3>
            <p>
              Enter policy details and upload the supporting document.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="policy-form">
          <div className="policy-form-grid">
            <div className="policy-field">
              <label>Policy Code</label>
              <input
                name="policy_code"
                value={form.policy_code}
                onChange={handleChange}
                placeholder="Example: HR-POL-004"
                required
              />
            </div>

            <div className="policy-field">
              <label>Policy Title</label>
              <input
                name="policy_title"
                value={form.policy_title}
                onChange={handleChange}
                placeholder="Example: Annual Leave Policy"
                required
              />
            </div>

            <div className="policy-field">
              <label>Category</label>
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Example: Leave Management"
                required
              />
            </div>

            <div className="policy-field">
              <label>Version</label>
              <input
                name="version_label"
                value={form.version_label}
                onChange={handleChange}
              />
            </div>

            <div className="policy-field full-width">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter a short policy description"
                rows="3"
              />
            </div>

            <div className="policy-field full-width">
              <label>Change Summary</label>
              <textarea
                name="change_summary"
                value={form.change_summary}
                onChange={handleChange}
                rows="2"
              />
            </div>

            <div className="policy-field full-width">
              <label>Policy Document (PDF or DOCX)</label>
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={(e) => setFile(e.target.files[0] || null)}
              />
              <small>
                Upload the policy document for processing and indexing.
              </small>
            </div>
          </div>

          <button
            type="submit"
            className="policy-submit-button"
            disabled={loading}
          >
            {loading ? "Processing..." : "Create Policy and Upload"}
          </button>
        </form>

        {message && <p className="policy-success">{message}</p>}
        {error && <p className="policy-error">{error}</p>}

        {createdPolicy && (
          <div className="created-policy">
            <h4>Recently Created Policy</h4>
            <p>
              <strong>Policy:</strong>{" "}
              {createdPolicy.policy_code} – {createdPolicy.policy_title}
            </p>
            <p><strong>Category:</strong> {createdPolicy.category}</p>
            <p><strong>Version:</strong> {createdPolicy.version_label}</p>
            <p><strong>Status:</strong> {createdPolicy.status}</p>
            <p>
              <strong>Document:</strong>{" "}
              {getDisplayFileName(createdPolicy.source_file_name)}
            </p>
            <p><strong>Text Chunks:</strong> {createdPolicy.chunks_created}</p>
          </div>
        )}
      </section>

      {/* Policy Library and Approval Workflow */}
      <section className="policy-section">
        <div className="policy-section-header">
          <div>
            <h3>Policy Library and Approval</h3>
            <p>
              Review policy versions, approve and publish policies.
            </p>
          </div>

          <span className="policy-count">
            {policies.length} Policies
          </span>
        </div>

        {loadingPolicies ? (
          <p>Loading policies...</p>
        ) : policies.length === 0 ? (
          <p>No HR policies found.</p>
        ) : (
          <div className="policy-library">
            {policies.map((policy) => (
              <div className="policy-library-card" key={policy.policy_id}>
                <div className="policy-card-header">
                  <div>
                    <span className="policy-code">
                      {policy.policy_code}
                    </span>
                    <h4>{policy.policy_title}</h4>
                    <p>{policy.category}</p>
                  </div>

                  {/* Card-level status removed to avoid duplicate badges. */}
                </div>

                <div className="policy-versions">
                  <h5>Document Versions</h5>

                  {(policy.versions || []).map((version) => {
                    const versionId = version.policy_version_id;
                    const status = version.status?.toLowerCase();
                    const dates = effectiveDates[versionId] || {};

                    const isBusy = actionLoading?.startsWith(
                      `${versionId}-`
                    );

                    return (
                      <div
                        className="policy-version-row"
                        key={versionId}
                      >
                        <div className="policy-version-info">
                          <strong>
                            Version {version.version_label}
                          </strong>

                          <p className="policy-document-name">
                            {getDisplayFileName(version.source_file_name)}
                          </p>

                          <div className="policy-version-details">
                            <span className={`policy-status ${status}`}>
                              {version.status}
                            </span>
                            <small>
                              {version.chunks_created} chunks
                            </small>
                          </div>

                          {version.submitted_at && (
                            <small>
                              Submitted:{" "}
                              {new Date(version.submitted_at).toLocaleString()}
                            </small>
                          )}

                          {version.approved_at && (
                            <small>
                              Approved:{" "}
                              {new Date(version.approved_at).toLocaleString()}
                            </small>
                          )}

                          {version.published_at && (
                            <small>
                              Published:{" "}
                              {new Date(version.published_at).toLocaleString()}
                            </small>
                          )}
                        </div>

                        <div className="policy-workflow-actions">
                          {status === "draft" && (
                            <button
                              type="button"
                              className="policy-submit-button"
                              disabled={Boolean(actionLoading)}
                              onClick={() =>
                                handleSubmitForReview(versionId)
                              }
                            >
                              {isBusy ? "Processing..." : "Submit for Review"}
                            </button>
                          )}

                          {status === "pending_review" && (
                            <button
                              type="button"
                              className="policy-submit-button"
                              disabled={Boolean(actionLoading)}
                              onClick={() => handleApprove(versionId)}
                            >
                              {isBusy ? "Processing..." : "Approve Policy"}
                            </button>
                          )}

                          {status === "approved" && (
                            <div className="policy-publish-controls">
                              <label>
                                Effective From
                                <input
                                  type="date"
                                  value={dates.effectiveFrom || ""}
                                  onChange={(e) =>
                                    updateEffectiveDate(
                                      versionId,
                                      "effectiveFrom",
                                      e.target.value
                                    )
                                  }
                                />
                              </label>

                              <label>
                                Effective To (Optional)
                                <input
                                  type="date"
                                  value={dates.effectiveTo || ""}
                                  onChange={(e) =>
                                    updateEffectiveDate(
                                      versionId,
                                      "effectiveTo",
                                      e.target.value
                                    )
                                  }
                                />
                              </label>

                              <button
                                type="button"
                                className="policy-submit-button"
                                disabled={Boolean(actionLoading)}
                                onClick={() => handlePublish(versionId)}
                              >
                                {isBusy ? "Publishing..." : "Publish Policy"}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          className="policy-submit-button"
          onClick={loadPolicies}
          disabled={loadingPolicies}
        >
          {loadingPolicies ? "Refreshing..." : "Refresh Policies"}
        </button>
      </section>
    </div>
  );
}

export default HRPolicies;
