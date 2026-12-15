
import { useEffect, useState } from "react";
import {
  createHRPolicy,
  uploadHRPolicyDocument,
  getHRPolicies,
} from "../../services/hrPolicyService";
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
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };
  const loadPolicies = async () => {
  setLoadingPolicies(true);

  try {
    const data = await getHRPolicies();
    setPolicies(data);
  } catch (err) {
    console.error("Load HR policies error:", err);
    setError(
      err.response?.data?.detail ||
      "Unable to load HR policies."
    );
  } finally {
    setLoadingPolicies(false);
  }
  };
  useEffect(() => {
      loadPolicies();
  }, []);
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
        source_file_name: result?.source_file_name || "No document uploaded",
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


  return (
    <div className="hr-policies-page">
      <div className="hr-page-header">
        <div>
          <h2>HR Policy Management</h2>
          <p>Create, upload and manage your organization's HR policies.</p>
        </div>
        <span className="hr-page-label">ADMINISTRATION</span>
      </div>

      <div className="policy-stats">
        <div className="policy-stat-card">
          <span>Total Policies</span>
          <h3>{policies.length}</h3>
        </div>
        <div className="policy-stat-card">
          <span>Published</span>
          <h3>{policies.filter(p => p.status === "published").length}</h3>
        </div>
        <div className="policy-stat-card">
          <span>Drafts</span>
          <h3>{policies.filter(p => p.status === "draft").length}</h3>
        </div>
        <div className="policy-stat-card">
          <span>Archived</span>
          <h3>{policies.filter(p => p.status === "archived").length}</h3>
        </div>
      </div>

      <section className="policy-section">
        <div className="policy-section-header">
          <div>
            <h3>Create New Policy</h3>
            <p>Enter policy details and upload the supporting document.</p>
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
              <small>Upload the policy document for processing and indexing.</small>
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
            <p><strong>Policy:</strong> {createdPolicy.policy_code} – {createdPolicy.policy_title}</p>
            <p><strong>Category:</strong> {createdPolicy.category}</p>
            <p><strong>Version:</strong> {createdPolicy.version_label}</p>
            <p><strong>Status:</strong> {createdPolicy.status}</p>
            <p><strong>Document:</strong> {createdPolicy.source_file_name}</p>
            <p><strong>Text Chunks:</strong> {createdPolicy.chunks_created}</p>
          </div>
        )}
      </section>

      <section className="policy-section">
        <div className="policy-section-header">
          <div>
            <h3>Policy Library</h3>
            <p>View your existing policies and their document versions.</p>
          </div>
          <span className="policy-count">{policies.length} Policies</span>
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
                    <span className="policy-code">{policy.policy_code}</span>
                    <h4>{policy.policy_title}</h4>
                    <p>{policy.category}</p>
                  </div>
                  <span className={`policy-status ${policy.status}`}>
                    {policy.status}
                  </span>
                </div>

                <div className="policy-versions">
                  <h5>Document Versions</h5>

                  {(policy.versions || []).map((version) => (
                    <div
                      className="policy-version-row"
                      key={version.policy_version_id}
                    >
                      <div>
                        <strong>Version {version.version_label}</strong>
                        <p>{version.source_file_name || "No document uploaded"}</p>
                      </div>
                      <div className="policy-version-details">
                        <span>{version.status}</span>
                        <small>{version.chunks_created} chunks</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default HRPolicies;