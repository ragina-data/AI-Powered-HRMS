
import api from "./api";

// Create a new HR policy and its initial draft version.
export const createHRPolicy = async (policyData) => {
  const response = await api.post("/hr-policies", policyData);
  return response.data;
};

// Upload a PDF or DOCX document to a policy version.
export const uploadHRPolicyDocument = async (
  policyVersionId,
  file
) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    `/hr-policies/${policyVersionId}/document`,
    formData
  );

  return response.data;
};

// Retrieve all HR policies and their versions.
export const getHRPolicies = async () => {
  const response = await api.get("/hr-policies");
  return response.data;
};

// Submit a draft policy version for review.
export const submitHRPolicyForReview = async (policyVersionId) => {
  const response = await api.post(
    `/hr-policies/${policyVersionId}/submit`
  );
  return response.data;
};

// Approve a policy version pending review.
export const approveHRPolicy = async (policyVersionId) => {
  const response = await api.post(
    `/hr-policies/${policyVersionId}/approve`
  );
  return response.data;
};

// Publish an approved policy version.
export const publishHRPolicy = async (
  policyVersionId,
  effectiveFrom,
  effectiveTo = null
) => {
  const response = await api.post(
    `/hr-policies/${policyVersionId}/publish`,
    null,
    {
      params: {
        effective_from: effectiveFrom,
        ...(effectiveTo ? { effective_to: effectiveTo } : {}),
      },
    }
  );

  return response.data;
};
