import api from "../../axios";

const BASE_PATH = "/Client";

// ===============================
// PREVIEW MOTOR INSURANCE
// ===============================
export const previewMotorInsurance = async (formData: FormData) => {
  const response = await api.post(
    `${BASE_PATH}/apply/motor/preview`,
    formData
  );

  return response.data;
};

export const confirmMotorInsurance = async (applicationId: string, clientId?: string) => {
  console.log("🚀 [DEBUG] confirmMotorInsurance called with ID:", applicationId, "for ClientId:", clientId);

  if (!applicationId) {
    console.error("❌ [ERROR] No applicationId provided to confirmMotorInsurance");
    throw new Error("Application ID is missing");
  }

  const formData = new FormData();
  formData.append("ApplicationId", applicationId);

  console.log("📦 [DEBUG] Motor Confirmation Attempting POST to /confirm with payload: ApplicationId only (multipart/form-data)");

  try {
    const response = await api.post(`${BASE_PATH}/apply/motor/confirm`, formData);
    console.log("✅ [DEBUG] Motor application confirmed successfully:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("❌ [ERROR] Motor confirmation failed.");
    console.error("❌ [ERROR] Status:", error.response?.status);
    console.error("❌ [ERROR] Error Data:", error.response?.data);

    // Detailed backend exception if available
    const backendMessage = typeof error.response?.data === 'string'
      ? error.response.data
      : JSON.stringify(error.response?.data, null, 2);

    console.error("❌ [ERROR] Full Backend Response:", backendMessage);
    throw error;
  }
};
