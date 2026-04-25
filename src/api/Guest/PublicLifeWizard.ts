import api from "../axios";

/* 🔐 Step 1 — Verify Policy */
export const verifyPolicy = async (data: {
  secretKey: string;
  beneficiaryEmail: string;
}) => {
  const formData = new FormData();
  formData.append("SecretKey", data.secretKey);
  formData.append("BeneficiaryEmail", data.beneficiaryEmail);

  console.log("Verifying policy with:", { 
    secretKey: data.secretKey, 
    email: data.beneficiaryEmail 
  });

  const response = await api.post(
    "/Guest/verify-policy",
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    }
  );

  console.log("Verify policy response:", response.data);
  return response.data;
};

/* 📝 Step 2 — Report Life Claim */
export const submitLifeClaim = async (
  applicationId: string,
  data: {
    ClaimReason: string;
    IncidentDate: string;
    Description: string;
    HospitalName?: string;
    DeathCertificatePdf: File;
    MedicalReportPdf?: File;
    HospitalDischargeSummaryPdf?: File;
  }
) => {
  const formData = new FormData();

  // REQUIRED fields (exact names as backend expects)
  formData.append("ClaimReason", data.ClaimReason);
  formData.append("IncidentDate", data.IncidentDate);
  formData.append("Description", data.Description);
  formData.append("DeathCertificatePdf", data.DeathCertificatePdf);

  // OPTIONAL fields
  if (data.HospitalName && data.HospitalName.trim() !== "") {
    formData.append("HospitalName", data.HospitalName);
  }

  if (data.MedicalReportPdf) {
    formData.append("MedicalReportPdf", data.MedicalReportPdf);
  }

  if (data.HospitalDischargeSummaryPdf) {
    formData.append("HospitalDischargeSummaryPdf", data.HospitalDischargeSummaryPdf);
  }

  // Log what we're sending
  console.log("=== Submitting Life Claim ===");
  console.log("Application ID:", applicationId);
  console.log("Claim Reason:", data.ClaimReason);
  console.log("Incident Date:", data.IncidentDate);
  console.log("Description:", data.Description);
  console.log("Hospital Name:", data.HospitalName || "(not provided)");
  console.log("Files:", {
    DeathCertificate: data.DeathCertificatePdf.name,
    MedicalReport: data.MedicalReportPdf?.name || "(not provided)",
    DischargeSummary: data.HospitalDischargeSummaryPdf?.name || "(not provided)"
  });

  const response = await api.post(
    `/Guest/report-claim/${applicationId}`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    }
  );

  console.log("Claim submission response:", response.data);
  return response.data;
};