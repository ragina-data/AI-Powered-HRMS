
import api from "./api";

// Create a new HR policy and its initial draft version
export const createHRPolicy = async (policyData) => {
  const response = await api.post("/hr-policies", policyData);
  return response.data;
};

// Upload a PDF or DOCX document to a policy version
export const uploadHRPolicyDocument = async (
  policyVersionId,
  file
) => {
  const formData = new FormData();
  formData.append("file", file);

 const response = await api.post(
  `/hr-policies/${policyVersionId}/document`,
  formData,
  {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  }
);

  return response.data;
};
export const getHRPolicies = async () => {
  const response = await api.get("/hr-policies");
  return response.data;
};