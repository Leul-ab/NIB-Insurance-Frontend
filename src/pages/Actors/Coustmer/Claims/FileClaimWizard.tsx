import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, ChevronLeft, ChevronRight, FileUp, MapPin, ShieldCheck, User, CarFront, XCircle, Heart, X, Building } from 'lucide-react';

import { getPaidApplications, type Policy } from "../../../../api/Coustomer/Policy/policiesApi";
import { submitMotorClaim, submitLifeClaim } from "../../../../api/Coustomer/Claims/claimsApi";

const MOTOR_INCIDENT_TYPES = [
  { label: 'Collision', value: 'Collision' },
  { label: 'Theft', value: 'Theft' },
  { label: 'Fire', value: 'Fire' },
  { label: 'Natural Disaster', value: 'NaturalDisaster' },
  { label: 'Vandalism', value: 'Vandalism' },
  { label: 'Other', value: 'Other' }
];

const LIFE_CLAIM_CAUSES = [
  { label: 'Natural Death', value: 'NaturalDeath' },
  { label: 'Accidental Death', value: 'AccidentalDeath' },
  { label: 'Critical Illness', value: 'CriticalIllness' },
  { label: 'Permanent Disability', value: 'PermanentDisability' },
  { label: 'Temporary Disability', value: 'TemporaryDisability' }
];

interface IncidentDetails {
  date: string;
  time: string;
  location: string;
  type: string;
  description: string;
  policeReport?: string;
  // Life-specific fields
  hospitalName?: string;
  claimReason?: string;
}

interface OtherParty {
  name: string;
  contact: string;
  licensePlate?: string;
}

const getClaimType = (policy: Policy | null): "motor" | "life" | null => {
  if (!policy) return null;

  if (policy.category === "MOTOR") return "motor";
  if (policy.category === "LIFE") return "life";

  return null;
};

const FileClaimWizard: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loadingPolicies, setLoadingPolicies] = useState(true);

  // Step 1: Policy selection
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>('');
  const selectedPolicy = useMemo(
    () => policies.find(p => p.id === selectedPolicyId) || null,
    [selectedPolicyId, policies]
  );

  const claimType = getClaimType(selectedPolicy);

  // Step 2: Incident details
  const [incident, setIncident] = useState<IncidentDetails>({
    date: '',
    time: '',
    location: '',
    type: '',
    description: '',
    policeReport: ''
  });

  // Life-specific claim cause
  const [lifeCause, setLifeCause] = useState<string>('');

  // Step 3: Parties & Vehicle
  const [otherParties, setOtherParties] = useState<OtherParty[]>([]);
  const addOtherParty = () => setOtherParties(prev => [...prev, { name: '', contact: '', licensePlate: '' }]);
  const updateOtherParty = (idx: number, field: keyof OtherParty, value: string) => {
    setOtherParties(prev => prev.map((p, i) => i === idx ? { ...p, [field]: value } : p));
  };
  const removeOtherParty = (idx: number) => setOtherParties(prev => prev.filter((_, i) => i !== idx));

  // Step 4: Evidence upload - MULTIPLE images
  const [evidenceImages, setEvidenceImages] = useState<File[]>([]);
  const [trafficPoliceReportFile, setTrafficPoliceReportFile] = useState<File | null>(null);

  // Life-specific evidence
  const [deathCertificateFile, setDeathCertificateFile] = useState<File | null>(null);
  const [medicalReportFile, setMedicalReportFile] = useState<File | null>(null);
  const [hospitalDischargeFile, setHospitalDischargeFile] = useState<File | null>(null);

  const handleEvidenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);
    setEvidenceImages(prev => [...prev, ...newFiles]);
  };

  const removeEvidenceImage = (index: number) => {
    setEvidenceImages(prev => prev.filter((_, i) => i !== index));
  };

  const handlePoliceReportUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setTrafficPoliceReportFile(e.target.files[0]);
  };

  const removePoliceReport = () => {
    setTrafficPoliceReportFile(null);
  };

  // Submission
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [claimRef, setClaimRef] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const loadPolicies = async () => {
      try {
        const data = await getPaidApplications();
        setPolicies(data.filter(p => p.status === "Active"));
      } catch (e) {
        console.error("Failed to load policies", e);
      } finally {
        setLoadingPolicies(false);
      }
    };

    loadPolicies();
  }, []);

  const canNext = (): boolean => {
    if (step === 1) return !!selectedPolicyId;
    if (step === 2) {
      if (!incident.date || !incident.time || !incident.description) {
        return false;
      }
      // For motor claims, incident type is required
      if (claimType === 'motor' && !incident.type) return false;
      // For life claims, claim reason is required
      if (claimType === 'life' && !incident.claimReason && !lifeCause) return false;
      return true;
    }
    if (step === 3) return true; // optional
    if (step === 4) {
      if (claimType === 'motor') {
        return evidenceImages.length > 0; // require at least one file for motor
      } else if (claimType === 'life') {
        // For life claims, require at least DeathCertificate OR MedicalReport
        return !!(deathCertificateFile || medicalReportFile);
      }
      return true;
    }
    return true;
  };

  const next = () => { if (canNext()) setStep((s) => Math.min(5, s + 1) as 1 | 2 | 3 | 4 | 5); };
  const back = () => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4 | 5);

  const handleSubmitClaim = async () => {
    if (!selectedPolicy || !claimType) {
      setError('Please select a policy');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const formData = new FormData();
      let response;

      if (claimType === "motor") {
        // ✅ Motor claim - existing format
        const incidentDateTime = `${incident.date}T${incident.time}:00.000Z`;
        formData.append("IncidentDate", incidentDateTime);

        // 2. IncidentTime: "HH:mm" format (keep colon for valid TimeSpan parsing)
        const time24h = incident.time;
        formData.append("IncidentTime", time24h);

        formData.append("Location", incident.location);
        formData.append("Description", incident.description);
        formData.append("IncidentType", incident.type);

        // EvidenceImages: MULTIPLE files (array)
        evidenceImages.forEach(img => {
          formData.append("EvidenceImages", img);
        });

        // TrafficPoliceReportPdf: SINGLE file (only for motor)
        if (trafficPoliceReportFile) {
          formData.append("TrafficPoliceReportPdf", trafficPoliceReportFile);
        }


        // ✅ IMPORTANT: Use motorApplicationId from rawApplication
        const motorApplicationId = selectedPolicy.rawApplication?.applicationId;
        if (!motorApplicationId) {
          console.error("Debug: Policy with missing app ID:", selectedPolicy);
          throw new Error("Motor application ID not found");
        }
        response = await submitMotorClaim(motorApplicationId, formData);
      } else if (claimType === "life") {
        // ✅ Life claim - match backend API exactly

        // 1. ClaimReason (string) - from incident.claimReason or lifeCause
        formData.append("ClaimReason", incident.claimReason || lifeCause);

        // 2. DeathCertificatePdf (file)
        if (deathCertificateFile) {
          formData.append("DeathCertificatePdf", deathCertificateFile);
        }

        // 3. MedicalReportPdf (file)
        if (medicalReportFile) {
          formData.append("MedicalReportPdf", medicalReportFile);
        }

        // 4. HospitalDischargeSummaryPdf (file)
        if (hospitalDischargeFile) {
          formData.append("HospitalDischargeSummaryPdf", hospitalDischargeFile);
        }

        // 5. HospitalName (string)
        if (incident.hospitalName) {
          formData.append("HospitalName", incident.hospitalName);
        }

        // 6. IncidentDate (ISO string)
        const incidentDateTime = `${incident.date}T${incident.time}:00.000Z`;
        formData.append("IncidentDate", incidentDateTime);

        // 7. Description (string)
        formData.append("Description", incident.description);

        // 8. Additional evidence images (if any)
        evidenceImages.forEach(img => {
          formData.append("EvidenceImages", img); // Optional field
        });

        // Submit life claim using policy ID
        response = await submitLifeClaim(selectedPolicy.id, formData);
      }

      // Handle response
      if (response?.data?.claimId) {
        setClaimRef(response.data.claimId);
        setShowSuccess(true);
      } else {
        // Fallback to mock reference if API doesn't return one
        const ref = 'CLM-' + Math.floor(100000 + Math.random() * 900000);
        setClaimRef(ref);
        setShowSuccess(true);
      }
    } catch (err: any) {
      console.error('Failed to submit claim:', err);

      // ✅ IMPROVED ERROR HANDLING
      if (err.response?.status === 400 && err.response?.data?.errors) {
        // Validation error
        const validationErrors = err.response.data.errors;
        console.error("FULL VALIDATION ERRORS:", JSON.stringify(validationErrors, null, 2));

        const errorMessages = Object.entries(validationErrors)
          .map(([field, messages]: [string, any]) => `${field}: ${messages.join(', ')}`)
          .join(' | ');
        setError(`Validation Failed: ${errorMessages}`);
      } else {
        setError(err.response?.data?.message || 'Failed to submit claim. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 py-10 px-4 md:px-8">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-xl border border-amber-100 p-6 md:p-10">
        {/* Step Progress */}
        <div className="flex items-center justify-center gap-3 md:gap-6 mb-8">
          {[1, 2, 3, 4, 5].map((id, idx) => (
            <React.Fragment key={id}>
              <div className="flex flex-col items-center text-center">
                <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center ${step > id ? 'border-amber-500 bg-amber-50 text-black' : step === id ? 'border-black bg-amber-400' : 'border-amber-200 text-amber-300'}`}>
                  {id === 1 && <ShieldCheck className="w-6 h-6" />}
                  {id === 2 && <Calendar className="w-6 h-6" />}
                  {id === 3 && <User className="w-6 h-6" />}
                  {id === 4 && <FileUp className="w-6 h-6" />}
                  {id === 5 && <CheckCircle2 className="w-6 h-6" />}
                </div>
                <p className={`mt-2 text-xs sm:text-sm font-semibold ${step === id ? 'text-black' : 'text-amber-400'}`}>
                  {id === 1 && 'Policy'}
                  {id === 2 && (
                    claimType === 'motor' ? 'Vehicle Incident' :
                      claimType === 'life' ? 'Life Incident' : 'Incident'
                  )}
                  {id === 3 && 'Parties & Vehicle'}
                  {id === 4 && 'Evidence'}
                  {id === 5 && 'Review'}
                </p>
              </div>
              {idx < 4 && (
                <div className="flex-1 h-[2px] max-w-[60px] md:max-w-[100px] bg-gradient-to-r from-amber-200 to-amber-400" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-start gap-3">
            <XCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div className="text-sm font-medium">
              {error}
            </div>
          </div>
        )}

        {/* Header */}
        <header className="mb-8 text-center">
          <p className="text-sm text-amber-600 font-semibold uppercase tracking-wide">File a Claim</p>
          <h1 className="text-3xl md:text-4xl font-bold text-amber-900 mt-2">Submit Your Claim</h1>
          <p className="text-amber-700 mt-2">
            {claimType === 'motor'
              ? 'Provide details about your vehicle incident, upload evidence, and submit for review.'
              : claimType === 'life'
                ? 'Provide details about your life insurance claim, upload evidence, and submit for review.'
                : 'Provide details about your incident, upload evidence, and submit for review.'
            }
          </p>
        </header>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Step Content */}
        {step === 1 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-[#000000]">Select Policy</h2>
            {loadingPolicies ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
                <span className="ml-3 text-amber-600">Loading policies...</span>
              </div>
            ) : policies.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-amber-600">No active policies found.</p>
                <button
                  onClick={() => navigate('/policy')}
                  className="mt-3 px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600"
                >
                  View Policies
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {policies.map(p => (
                  <label key={p.id} className={`border rounded-2xl p-4 cursor-pointer transition-colors ${selectedPolicyId === p.id ? 'border-amber-500 bg-amber-50' : 'border-amber-200 hover:border-amber-400'}`}>
                    <input type="radio" name="policy" className="hidden" checked={selectedPolicyId === p.id} onChange={() => setSelectedPolicyId(p.id)} />
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-[#000000]">
                          {p.policyNumber} · {p.name}
                        </p>
                        <p className="text-sm text-[#5D4037]">
                          {p.category === "MOTOR"
                            ? p.rawApplication?.model
                            : p.name}
                        </p>
                        <p className="text-xs text-[#5D4037] mt-1">
                          Active · Premium {p.premium.toLocaleString()} ETB
                        </p>
                      </div>
                      {p.category === "MOTOR" ? (
                        <CarFront className="w-6 h-6 text-amber-500" />
                      ) : (
                        <Heart className="w-6 h-6 text-red-500" />
                      )}
                    </div>
                  </label>
                ))}
              </div>
            )}
          </section>
        )}

        {step === 2 && (
          <section className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-[#000000]">
                {claimType === 'motor'
                  ? 'Vehicle Incident Details'
                  : claimType === 'life'
                    ? 'Life Claim Details'
                    : 'Incident Details'
                }
              </h2>
              <p className="text-sm text-amber-600 mt-1">
                {claimType === 'motor'
                  ? 'Please provide details about your vehicle incident'
                  : claimType === 'life'
                    ? 'Please provide details about your life insurance claim'
                    : 'Please provide details about your incident'
                }
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#000000] mb-1">Incident Date</label>
                <input
                  type="date"
                  value={incident.date}
                  onChange={e => setIncident({ ...incident, date: e.target.value })}
                  className="w-full border border-amber-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-300"
                />
                <p className="text-xs text-amber-500 mt-1">Will be sent as: {incident.date ? `${incident.date}T${incident.time || '00:00'}:00.000Z` : 'Select date'}</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#000000] mb-1">Incident Time (24h format)</label>
                <input
                  type="time"
                  value={incident.time}
                  onChange={e => setIncident({ ...incident, time: e.target.value })}
                  className="w-full border border-amber-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-300"
                />
                <p className="text-xs text-amber-500 mt-1">Will be sent as: {incident.time || 'Select time'}</p>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-[#000000] mb-1">Location</label>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-amber-500" />
                  <input
                    placeholder="Address or location"
                    value={incident.location}
                    onChange={e => setIncident({ ...incident, location: e.target.value })}
                    className="flex-1 border border-amber-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-300"
                  />
                </div>
              </div>

              {/* Motor-specific fields */}
              {claimType === 'motor' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-[#000000] mb-1">Type of Vehicle Incident</label>
                    <select
                      value={incident.type}
                      onChange={e => setIncident({ ...incident, type: e.target.value })}
                      className="w-full border border-amber-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-300"
                    >
                      <option value="">Select incident type</option>
                      {MOTOR_INCIDENT_TYPES.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#000000] mb-1">Traffic Police Report (PDF/Image)</label>
                    <div className="space-y-2">
                      {!trafficPoliceReportFile ? (
                        <>
                          <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg"
                            onChange={handlePoliceReportUpload}
                            className="w-full border border-amber-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-300"
                          />
                          <p className="text-xs text-amber-600">Upload police report as PDF or image (optional)</p>
                        </>
                      ) : (
                        <div className="border border-amber-200 rounded-xl p-3 bg-amber-50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <FileUp className="w-4 h-4 text-amber-500" />
                              <span className="text-sm">{trafficPoliceReportFile.name}</span>
                            </div>
                            <button
                              type="button"
                              onClick={removePoliceReport}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                      <input
                        placeholder="Police report number (optional text)"
                        value={incident.policeReport}
                        onChange={e => setIncident({ ...incident, policeReport: e.target.value })}
                        className="w-full border border-amber-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-300"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Life-specific fields */}
              {claimType === 'life' && (
                <>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-[#000000] mb-1">Claim Reason *</label>
                    <input
                      type="text"
                      value={incident.claimReason || ''}
                      onChange={e => setIncident({ ...incident, claimReason: e.target.value })}
                      placeholder="e.g., Natural Death, Critical Illness, etc."
                      className="w-full border border-amber-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-300"
                    />
                    <p className="text-xs text-amber-600 mt-1">This will be sent as "ClaimReason" to the backend</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#000000] mb-1">Hospital Name (Optional)</label>
                    <div className="flex items-center gap-2">
                      <Building className="w-5 h-5 text-amber-500" />
                      <input
                        type="text"
                        value={incident.hospitalName || ''}
                        onChange={e => setIncident({ ...incident, hospitalName: e.target.value })}
                        placeholder="Name of hospital"
                        className="flex-1 border border-amber-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-300"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#000000] mb-1">Life Claim Cause</label>
                    <select
                      value={lifeCause}
                      onChange={e => setLifeCause(e.target.value)}
                      className="w-full border border-amber-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-300"
                    >
                      <option value="">Select cause of claim</option>
                      {LIFE_CLAIM_CAUSES.map(cause => (
                        <option key={cause.value} value={cause.value}>{cause.label}</option>
                      ))}
                    </select>
                    <p className="text-xs text-amber-600 mt-1">This helps categorize your claim</p>
                  </div>
                </>
              )}

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-[#000000] mb-1">
                  {claimType === 'motor'
                    ? 'Incident Description'
                    : claimType === 'life'
                      ? 'Claim Description *'
                      : 'Description'
                  }
                </label>
                <textarea
                  rows={4}
                  placeholder={
                    claimType === 'motor'
                      ? "Describe what happened with your vehicle..."
                      : claimType === 'life'
                        ? "Describe the circumstances of the claim..."
                        : "Describe what happened..."
                  }
                  value={incident.description}
                  onChange={e => setIncident({ ...incident, description: e.target.value })}
                  className="w-full border border-amber-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-300"
                />
                <p className="text-xs text-amber-600 mt-1">
                  {claimType === 'motor'
                    ? 'Provide detailed information about the vehicle incident'
                    : claimType === 'life'
                      ? 'Provide detailed information about the life insurance claim'
                      : 'Provide detailed information about the incident'
                  }
                </p>
              </div>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-[#000000]">
                {claimType === 'motor'
                  ? 'Vehicle & Other Parties'
                  : claimType === 'life'
                    ? 'Witnesses & Contacts'
                    : 'Parties & Vehicle'
                }
              </h2>
              <p className="text-sm text-amber-600 mt-1">
                {claimType === 'motor'
                  ? 'Information about your vehicle and other parties involved'
                  : claimType === 'life'
                    ? 'Information about witnesses and relevant contacts'
                    : 'Information about parties involved'
                }
              </p>
            </div>

            {claimType === 'motor' && (
              <div className="border rounded-2xl p-4 border-amber-200 bg-amber-50">
                <div className="flex items-center gap-2 mb-2">
                  <CarFront className="w-5 h-5 text-amber-500" />
                  <p className="text-sm font-semibold text-[#000000]">Your Vehicle Information</p>
                </div>
                <p className="text-sm text-[#5D4037]">
                  {selectedPolicy ?
                    `${selectedPolicy.rawApplication?.model || 'Vehicle'} · ${selectedPolicy.rawApplication?.plateNumber || 'N/A'}`
                    : 'Select policy in Step 1'}
                </p>
                {selectedPolicy?.rawApplication && (
                  <div className="mt-2 text-xs text-amber-700 grid grid-cols-2 gap-1">
                    <span>Year: {selectedPolicy.rawApplication.yearOfManufacture}</span>
                    <span>Policy: {selectedPolicy.policyNumber}</span>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#000000]">
                    {claimType === 'motor' ? 'Other Parties Involved' : 'Witnesses & Contacts'}
                  </p>
                  <p className="text-xs text-amber-600">
                    {claimType === 'motor'
                      ? 'Add other drivers or parties involved in the incident (Optional)'
                      : 'Add witnesses or emergency contacts for your claim (Optional)'
                    }
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addOtherParty}
                  className="px-3 py-2 rounded-xl bg-amber-100 text-amber-800 text-sm font-semibold hover:bg-amber-200"
                >
                  Add {claimType === 'motor' ? 'Party' : 'Contact'}
                </button>
              </div>

              {otherParties.length === 0 && (
                <div className="text-center py-4 border border-dashed border-amber-200 rounded-xl">
                  <p className="text-sm text-[#5D4037]">
                    {claimType === 'motor'
                      ? 'No other parties added.'
                      : 'No witnesses or contacts added.'
                    }
                  </p>
                  <p className="text-xs text-amber-600 mt-1">
                    {claimType === 'motor'
                      ? 'Click "Add Party" to include other drivers or witnesses'
                      : 'Click "Add Contact" to include witnesses or emergency contacts'
                    }
                  </p>
                </div>
              )}

              {otherParties.map((p, idx) => (
                <div key={idx} className="border border-amber-200 rounded-xl p-4 bg-amber-50">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-amber-500" />
                      <span className="text-sm font-semibold text-[#000000]">
                        {claimType === 'motor' ? 'Party' : 'Contact'} #{idx + 1}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeOtherParty(idx)}
                      className="text-xs text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#000000] mb-1">Name</label>
                      <input
                        value={p.name}
                        onChange={e => updateOtherParty(idx, 'name', e.target.value)}
                        placeholder={claimType === 'motor' ? "Driver name" : "Witness name"}
                        className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#000000] mb-1">Contact</label>
                      <input
                        value={p.contact}
                        onChange={e => updateOtherParty(idx, 'contact', e.target.value)}
                        placeholder="Phone or email"
                        className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-300"
                      />
                    </div>
                    {claimType === 'motor' && (
                      <div>
                        <label className="block text-xs font-semibold text-[#000000] mb-1">License Plate (optional)</label>
                        <input
                          value={p.licensePlate || ''}
                          onChange={e => updateOtherParty(idx, 'licensePlate', e.target.value)}
                          placeholder="Vehicle plate"
                          className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-300"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-[#000000]">Evidence Upload</h2>
              <p className="text-sm text-amber-600 mt-1">
                {claimType === 'motor'
                  ? 'Upload photos, documents, or other evidence to support your claim'
                  : 'Upload required documents for life insurance claim'
                }
              </p>
            </div>

            {claimType === 'motor' ? (
              // Motor evidence upload
              <div className="space-y-4">
                <div className="border-2 border-dashed border-amber-300 rounded-2xl p-8 text-center bg-amber-50">
                  <FileUp className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-amber-800 mb-1">Upload Evidence Images *</p>
                  <p className="text-xs text-amber-600 mb-4">
                    Upload photos of damage, scene, documents, etc. (PNG, JPG, PDF)
                  </p>
                  <input
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.pdf"
                    onChange={handleEvidenceUpload}
                    className="hidden"
                    id="evidence-upload"
                  />
                  <label
                    htmlFor="evidence-upload"
                    className="inline-block px-5 py-3 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 cursor-pointer"
                  >
                    Choose Files
                  </label>
                  <p className="text-xs text-amber-600 mt-3">
                    You can select multiple files at once
                  </p>
                </div>

                {evidenceImages.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#000000]">
                        Uploaded Evidence ({evidenceImages.length} files)
                      </p>
                      <p className="text-xs text-amber-600">
                        All files will be sent as EvidenceImages array
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {evidenceImages.map((file, idx) => (
                        <div key={idx} className="border border-amber-200 rounded-xl p-3 bg-amber-50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <FileUp className="w-4 h-4 text-amber-500 flex-shrink-0" />
                              <div className="overflow-hidden">
                                <p className="text-sm truncate">{file.name}</p>
                                <p className="text-xs text-amber-700">
                                  {(file.size / 1024).toFixed(1)} KB
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeEvidenceImage(idx)}
                              className="text-red-500 hover:text-red-700 ml-2 flex-shrink-0"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : claimType === 'life' ? (
              // Life-specific document upload
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Death Certificate */}
                  <div className={`border-2 border-dashed rounded-2xl p-6 text-center ${deathCertificateFile ? 'border-green-500 bg-green-50' : 'border-amber-300 bg-amber-50'}`}>
                    <FileUp className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-amber-800 mb-1">Death Certificate (PDF)</p>
                    <p className="text-xs text-amber-600 mb-4">Required for death claims</p>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setDeathCertificateFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="death-certificate"
                    />
                    <label
                      htmlFor="death-certificate"
                      className="inline-block px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 cursor-pointer"
                    >
                      {deathCertificateFile ? 'Change File' : 'Upload PDF'}
                    </label>
                    {deathCertificateFile && (
                      <div className="mt-3 p-2 bg-white rounded-lg border border-amber-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm truncate">{deathCertificateFile.name}</span>
                          <button
                            type="button"
                            onClick={() => setDeathCertificateFile(null)}
                            className="text-red-500 hover:text-red-700 ml-2"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Medical Report */}
                  <div className={`border-2 border-dashed rounded-2xl p-6 text-center ${medicalReportFile ? 'border-green-500 bg-green-50' : 'border-amber-300 bg-amber-50'}`}>
                    <FileUp className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-amber-800 mb-1">Medical Report (PDF)</p>
                    <p className="text-xs text-amber-600 mb-4">Required for illness/disability claims</p>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setMedicalReportFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="medical-report"
                    />
                    <label
                      htmlFor="medical-report"
                      className="inline-block px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 cursor-pointer"
                    >
                      {medicalReportFile ? 'Change File' : 'Upload PDF'}
                    </label>
                    {medicalReportFile && (
                      <div className="mt-3 p-2 bg-white rounded-lg border border-amber-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm truncate">{medicalReportFile.name}</span>
                          <button
                            type="button"
                            onClick={() => setMedicalReportFile(null)}
                            className="text-red-500 hover:text-red-700 ml-2"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Hospital Discharge Summary */}
                  <div className="border-2 border-dashed border-amber-300 rounded-2xl p-6 text-center bg-amber-50">
                    <FileUp className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-amber-800 mb-1">Hospital Discharge Summary (PDF)</p>
                    <p className="text-xs text-amber-600 mb-4">If hospitalized (Optional)</p>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setHospitalDischargeFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="discharge-summary"
                    />
                    <label
                      htmlFor="discharge-summary"
                      className="inline-block px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 cursor-pointer"
                    >
                      {hospitalDischargeFile ? 'Change File' : 'Upload PDF'}
                    </label>
                    {hospitalDischargeFile && (
                      <div className="mt-3 p-2 bg-white rounded-lg border border-amber-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm truncate">{hospitalDischargeFile.name}</span>
                          <button
                            type="button"
                            onClick={() => setHospitalDischargeFile(null)}
                            className="text-red-500 hover:text-red-700 ml-2"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Additional Evidence Images */}
                  <div className="border-2 border-dashed border-amber-300 rounded-2xl p-6 text-center bg-amber-50">
                    <FileUp className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-amber-800 mb-1">Additional Evidence</p>
                    <p className="text-xs text-amber-600 mb-4">Other supporting documents (Optional)</p>
                    <input
                      type="file"
                      multiple
                      accept=".png,.jpg,.jpeg,.pdf"
                      onChange={handleEvidenceUpload}
                      className="hidden"
                      id="additional-evidence"
                    />
                    <label
                      htmlFor="additional-evidence"
                      className="inline-block px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 cursor-pointer"
                    >
                      Upload Files
                    </label>
                    {evidenceImages.length > 0 && (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs font-semibold text-amber-700">
                          {evidenceImages.length} additional file(s)
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </section>
        )}

        {step === 5 && (
          <section className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-[#000000]">Review & Submit</h2>
              <p className="text-sm text-amber-600 mt-1">
                Review all information before submitting your claim
              </p>
            </div>

            <div className="space-y-4">
              {/* Policy Summary */}
              <div className="border border-amber-200 rounded-2xl p-4">
                <h3 className="text-sm font-semibold text-[#000000] mb-2">Policy Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-amber-600">Policy Number</p>
                    <p className="text-sm">{selectedPolicy?.policyNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-amber-600">Policy Type</p>
                    <p className="text-sm">{claimType?.toUpperCase() || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-amber-600">Insured Item</p>
                    <p className="text-sm">
                      {selectedPolicy?.rawApplication?.model || selectedPolicy?.name || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-amber-600">Premium</p>
                    <p className="text-sm">{selectedPolicy?.premium.toLocaleString()} ETB</p>
                  </div>
                </div>
              </div>

              {/* Incident Summary */}
              <div className="border border-amber-200 rounded-2xl p-4">
                <h3 className="text-sm font-semibold text-[#000000] mb-2">Incident Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-amber-600">Date & Time</p>
                    <p className="text-sm">
                      {incident.date} at {incident.time}
                    </p>
                    <p className="text-xs text-amber-500">
                      Will be sent as: {incident.date}T{incident.time}:00.000Z
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-amber-600">Location</p>
                    <p className="text-sm">{incident.location || 'N/A'}</p>
                  </div>
                  {claimType === 'motor' ? (
                    <div>
                      <p className="text-xs text-amber-600">Incident Type</p>
                      <p className="text-sm">
                        {MOTOR_INCIDENT_TYPES.find(t => t.value === incident.type)?.label || incident.type}
                      </p>
                    </div>
                  ) : claimType === 'life' ? (
                    <div>
                      <p className="text-xs text-amber-600">Claim Reason</p>
                      <p className="text-sm">
                        {incident.claimReason || LIFE_CLAIM_CAUSES.find(c => c.value === lifeCause)?.label || lifeCause}
                      </p>
                    </div>
                  ) : null}
                  {claimType === 'life' && incident.hospitalName && (
                    <div>
                      <p className="text-xs text-amber-600">Hospital Name</p>
                      <p className="text-sm">{incident.hospitalName}</p>
                    </div>
                  )}
                  {claimType === 'motor' && (
                    <div>
                      <p className="text-xs text-amber-600">Police Report</p>
                      <p className="text-sm">
                        {trafficPoliceReportFile
                          ? `File: ${trafficPoliceReportFile.name}`
                          : incident.policeReport || 'Not provided'}
                      </p>
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <p className="text-xs text-amber-600">Description</p>
                    <p className="text-sm">{incident.description || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Life claim documents review */}
              {claimType === 'life' && (
                <div className="border border-amber-200 rounded-2xl p-4">
                  <h3 className="text-sm font-semibold text-[#000000] mb-2">Life Claim Documents</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <p className="text-xs text-amber-600">Death Certificate</p>
                      <p className="text-sm">{deathCertificateFile ? deathCertificateFile.name : 'Not provided'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-amber-600">Medical Report</p>
                      <p className="text-sm">{medicalReportFile ? medicalReportFile.name : 'Not provided'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-amber-600">Discharge Summary</p>
                      <p className="text-sm">{hospitalDischargeFile ? hospitalDischargeFile.name : 'Not provided'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-amber-600">Additional Evidence</p>
                      <p className="text-sm">{evidenceImages.length} file(s)</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Evidence Summary for motor */}
              {claimType === 'motor' && (
                <div className="border border-amber-200 rounded-2xl p-4">
                  <h3 className="text-sm font-semibold text-[#000000] mb-2">Evidence</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm">Evidence Images</p>
                      <p className="text-sm font-semibold">{evidenceImages.length} files</p>
                    </div>
                    {evidenceImages.length > 0 && (
                      <div className="text-xs text-amber-600">
                        Files: {evidenceImages.map(f => f.name).join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Data Format Preview */}
              <div className="border border-amber-300 rounded-2xl p-4 bg-amber-50">
                <h3 className="text-sm font-semibold text-amber-800 mb-2">Data to be sent to backend:</h3>
                <div className="text-xs font-mono bg-white p-3 rounded-lg overflow-x-auto">
                  {claimType === 'motor' ? (
                    <>
                      <p>IncidentDate: "{incident.date}T{incident.time}:00.000Z"</p>
                      <p>IncidentTime: "{incident.time}"</p>
                      <p>Location: "{incident.location}"</p>
                      <p>Description: "{incident.description}"</p>
                      <p>IncidentType: "{incident.type}"</p>
                      <p>EvidenceImages: [{evidenceImages.length} file(s)]</p>
                      {trafficPoliceReportFile && (
                        <p>TrafficPoliceReportPdf: "{trafficPoliceReportFile.name}"</p>
                      )}
                    </>
                  ) : claimType === 'life' ? (
                    <>
                      <p>ClaimReason: "{incident.claimReason || lifeCause}"</p>
                      {deathCertificateFile && (
                        <p>DeathCertificatePdf: "{deathCertificateFile.name}"</p>
                      )}
                      {medicalReportFile && (
                        <p>MedicalReportPdf: "{medicalReportFile.name}"</p>
                      )}
                      {hospitalDischargeFile && (
                        <p>HospitalDischargeSummaryPdf: "{hospitalDischargeFile.name}"</p>
                      )}
                      {incident.hospitalName && (
                        <p>HospitalName: "{incident.hospitalName}"</p>
                      )}
                      <p>IncidentDate: "{incident.date}T{incident.time}:00.000Z"</p>
                      <p>Description: "{incident.description}"</p>
                      {evidenceImages.length > 0 && (
                        <p>EvidenceImages: [{evidenceImages.length} file(s)]</p>
                      )}
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Navigation */}
        <div className="mt-8 flex flex-col md:flex-row justify-between gap-3">
          <button onClick={back} disabled={step === 1 || submitting} className="px-4 py-3 rounded-2xl border border-amber-300 text-amber-900 font-semibold text-sm hover:bg-amber-50 disabled:opacity-50 flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          {step < 5 ? (
            <button onClick={next} disabled={!canNext() || submitting} className="px-6 py-3 rounded-2xl bg-amber-500 text-white font-semibold text-sm hover:bg-amber-600 disabled:opacity-50 flex items-center gap-2">
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmitClaim} disabled={submitting} className="px-6 py-3 rounded-2xl bg-amber-500 text-white font-semibold text-sm hover:bg-amber-600 disabled:opacity-50 flex items-center gap-2">
              {submitting ? 'Submitting…' : 'Submit Claim'}
            </button>
          )}
        </div>
      </div>

      {/* Success Overlay */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-3xl p-10 border border-amber-200 shadow-2xl text-center">
            <div className="w-28 h-28 rounded-full bg-green-500 flex items-center justify-center mx-auto animate-bounce shadow-2xl">
              <CheckCircle2 className="w-16 h-16 text-white" />
            </div>
            <h3 className="mt-6 text-2xl font-bold text-[#000000]">Claim Submitted</h3>
            <p className="mt-2 text-[#5D4037]">Your claim has been submitted successfully.</p>
            <p className="mt-1 text-[#000000] font-semibold">Reference: {claimRef}</p>
            <div className="mt-6 flex gap-3 justify-center">
              <button onClick={() => { setShowSuccess(false); navigate('/claims'); }} className="px-5 py-3 rounded-2xl bg-amber-500 text-white font-semibold text-sm hover:bg-amber-600">
                Go to My Claims
              </button>
              <button onClick={() => setShowSuccess(false)} className="px-5 py-3 rounded-2xl border border-amber-300 text-amber-900 font-semibold text-sm hover:bg-amber-50">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileClaimWizard;