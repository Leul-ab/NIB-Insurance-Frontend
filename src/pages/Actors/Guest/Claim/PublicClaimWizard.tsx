import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, ChevronLeft, ChevronRight, FileUp, XCircle, ShieldCheck, X, AlertCircle, User, Mail, Phone, Heart } from 'lucide-react';
import { verifyPolicy, submitLifeClaim } from '../../../../api/Guest/PublicLifeWizard';

// Updated to match what backend accepts (based on successful test)
const LIFE_CLAIM_REASONS = [
    { label: 'Death', value: 'death' },
    { label: 'Natural Death', value: 'NaturalDeath' },
    { label: 'Accidental Death', value: 'AccidentalDeath' },
    { label: 'Critical Illness', value: 'CriticalIllness' },
    { label: 'Permanent Disability', value: 'PermanentDisability' }
];

const PublicClaimWizard: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [showExitConfirm, setShowExitConfirm] = useState(false);
    const [claimResponse, setClaimResponse] = useState<any>(null);

    // Step 1: Policy Verification
    const [secretKey, setSecretKey] = useState("");
    const [beneficiaryEmail, setBeneficiaryEmail] = useState("");
    const [applicationId, setApplicationId] = useState<string | null>(null);
    const [verifying, setVerifying] = useState(false);

    // Step 2: Claimant Information
    const [claimantInfo, setClaimantInfo] = useState({
        fullName: '',
        relationship: '',
        email: '',
        phone: ''
    });

    // Step 3: Incident Details
    const [claimReason, setClaimReason] = useState("");
    const [incidentDate, setIncidentDate] = useState("");
    const [description, setDescription] = useState("");
    const [hospitalName, setHospitalName] = useState("");

    // Step 4: Documents
    const [deathCertificate, setDeathCertificate] = useState<File | null>(null);
    const [medicalReport, setMedicalReport] = useState<File | null>(null);
    const [dischargeSummary, setDischargeSummary] = useState<File | null>(null);

    // Verify Policy
    const handleVerify = async () => {
        if (!secretKey.trim() || !beneficiaryEmail.trim()) {
            setError("Please enter both secret key and beneficiary email");
            return;
        }

        setVerifying(true);
        setError("");

        try {
            const res = await verifyPolicy({
                secretKey: secretKey.trim(),
                beneficiaryEmail: beneficiaryEmail.trim(),
            });

            // Backend returns applicationId directly
            setApplicationId(res.applicationId);
            setStep(2);
            console.log("Policy verified successfully:", res);
        } catch (err: any) {
            console.error("Verify policy error:", err);
            if (err.response?.data?.errors) {
                const validationErrors = Object.values(err.response.data.errors).flat();
                setError(validationErrors.join(', ') || "Validation failed");
            } else {
                setError(err.response?.data?.message || "Failed to verify policy. Please check your credentials.");
            }
        } finally {
            setVerifying(false);
        }
    };

    // Validate current step
    const canProceed = (): boolean => {
        switch (step) {
            case 1:
                return secretKey.trim() !== '' && beneficiaryEmail.trim() !== '';
            case 2:
                return (
                    claimantInfo.fullName.trim() !== '' &&
                    claimantInfo.relationship.trim() !== '' &&
                    claimantInfo.email.trim() !== '' &&
                    claimantInfo.phone.trim() !== ''
                );
            case 3:
                return (
                    claimReason.trim() !== '' &&
                    incidentDate.trim() !== '' &&
                    description.trim() !== ''
                );
            case 4:
                return deathCertificate !== null;
            default:
                return false;
        }
    };

    // Submit Claim
    const handleSubmitClaim = async () => {
        if (!applicationId) {
            setError("Please verify policy first");
            return;
        }

        if (!deathCertificate) {
            setError("Death certificate is required");
            return;
        }

        if (!claimReason.trim()) {
            setError("Please select a claim reason");
            return;
        }

        if (!incidentDate.trim()) {
            setError("Please enter incident date");
            return;
        }

        if (!description.trim()) {
            setError("Please enter description");
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            // Convert date to ISO string with current time (as backend expects)
            let incidentDateISO;

            if (incidentDate.includes('T')) {
                // If already includes time
                incidentDateISO = new Date(incidentDate).toISOString();
            } else {
                // Add current time to date
                const dateObj = new Date(incidentDate);
                const now = new Date();
                dateObj.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds());
                incidentDateISO = dateObj.toISOString();
            }

            console.log("Sending incident date:", incidentDateISO);

            const claimData = {
                ClaimReason: claimReason,
                IncidentDate: incidentDateISO,
                Description: description,
                HospitalName: hospitalName.trim() !== "" ? hospitalName : undefined,
                DeathCertificatePdf: deathCertificate,
                MedicalReportPdf: medicalReport || undefined,
                HospitalDischargeSummaryPdf: dischargeSummary || undefined
            };

            console.log("Submitting claim data:", claimData);

            const res = await submitLifeClaim(applicationId, claimData);
            setClaimResponse(res);
            setSuccess(true);
            console.log("Claim submitted successfully:", res);
        } catch (err: any) {
            console.error("Claim submission error:", err);
            if (err.response?.data?.errors) {
                const validationErrors = Object.values(err.response.data.errors).flat();
                setError(validationErrors.join(', ') || "Validation failed");
            } else {
                setError(err.response?.data?.message || err.message || "Failed to submit claim. Please check all fields.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleFileChange = (
        setter: React.Dispatch<React.SetStateAction<File | null>>,
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            // Validate file type
            const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
            if (!validTypes.includes(file.type)) {
                setError("Please upload only PDF or image files (PNG, JPG)");
                return;
            }
            setter(file);
            setError("");
        }
    };

    const resetForm = () => {
        setSecretKey("");
        setBeneficiaryEmail("");
        setApplicationId(null);
        setClaimantInfo({
            fullName: '',
            relationship: '',
            email: '',
            phone: ''
        });
        setClaimReason("");
        setIncidentDate("");
        setDescription("");
        setHospitalName("");
        setDeathCertificate(null);
        setMedicalReport(null);
        setDischargeSummary(null);
        setStep(1);
        setSuccess(false);
        setError("");
        setClaimResponse(null);
    };

    const nextStep = () => {
        if (canProceed()) {
            if (step < 4) {
                setStep((prev) => (prev + 1) as any);
                setError("");
            }
        }
    };

    const prevStep = () => {
        if (step > 1) {
            setStep((prev) => (prev - 1) as any);
            setError("");
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-amber-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-amber-100 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                        <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-bold text-amber-900 mb-2">Claim Submitted Successfully!</h2>

                    {claimResponse && (
                        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl">
                            <p className="text-sm font-semibold text-emerald-800 mb-2">Claim Reference:</p>
                            <p className="text-lg font-bold text-emerald-900">{claimResponse.claimId}</p>
                            <p className="text-xs text-emerald-700 mt-2">Status: {claimResponse.status}</p>
                        </div>
                    )}

                    <p className="text-amber-700 mb-6">
                        Your claim has been received. Our team will review it and contact you at {claimantInfo.email}.
                    </p>
                    <div className="space-y-4">
                        <button
                            onClick={resetForm}
                            className="w-full py-3 border-2 border-amber-200 text-amber-700 rounded-2xl font-bold hover:bg-amber-50 transition-colors"
                        >
                            Submit Another Claim
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="w-full py-3 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 transition-colors shadow-lg shadow-amber-200"
                        >
                            Back to Homepage
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 py-10 px-4 md:px-8">
            <div className="relative max-w-4xl mx-auto bg-white rounded-3xl shadow-xl border border-amber-100 overflow-hidden">
                {/* Progress Bar */}
                <div className="bg-amber-100 h-2 flex">
                    <div className={`flex-1 transition-all duration-500 ${step >= 1 ? 'bg-amber-500' : 'bg-transparent'}`} />
                    <div className={`flex-1 transition-all duration-500 ${step >= 2 ? 'bg-amber-500' : 'bg-transparent'}`} />
                    <div className={`flex-1 transition-all duration-500 ${step >= 3 ? 'bg-amber-500' : 'bg-transparent'}`} />
                    <div className={`flex-1 transition-all duration-500 ${step >= 4 ? 'bg-amber-500' : 'bg-transparent'}`} />
                </div>

                <div className="p-6 md:p-10">
                    <button
                        onClick={() => setShowExitConfirm(true)}
                        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-amber-100 text-amber-700 hover:bg-amber-200 flex items-center justify-center transition-colors z-10"
                        aria-label="Exit"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    {/* Header */}
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl mb-4">
                            <Heart className="w-8 h-8" />
                        </div>
                        <h1 className="text-3xl font-extrabold text-amber-900">Life Insurance Claim Submission</h1>
                        <p className="text-amber-600 mt-2">Public Portal for Beneficiaries</p>
                    </div>

                    {error && (
                        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-medium">{error}</p>
                                <button
                                    onClick={() => console.log("Full error:", error)}
                                    className="text-xs text-red-500 hover:text-red-700 mt-1"
                                >
                                    View details
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Stepper Content */}
                    <div className="min-h-[400px]">
                        {step === 1 && (
                            <div className="space-y-6">
                                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 items-center mb-6">
                                    <ShieldCheck className="w-6 h-6 text-amber-600" />
                                    <p className="text-sm text-amber-800">
                                        Enter the secret key and beneficiary email to verify the policy.
                                    </p>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-amber-900 mb-2">
                                            Secret Key *
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Enter the secret key provided to you"
                                            className="w-full bg-white border border-amber-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-amber-100 outline-none transition-all"
                                            value={secretKey}
                                            onChange={(e) => {
                                                setSecretKey(e.target.value);
                                                setError("");
                                            }}
                                            disabled={verifying}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-amber-900 mb-2">
                                            Beneficiary Email *
                                        </label>
                                        <input
                                            type="email"
                                            placeholder="beneficiary@example.com"
                                            className="w-full bg-white border border-amber-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-amber-100 outline-none transition-all"
                                            value={beneficiaryEmail}
                                            onChange={(e) => {
                                                setBeneficiaryEmail(e.target.value);
                                                setError("");
                                            }}
                                            disabled={verifying}
                                        />
                                    </div>
                                </div>

                                <button
                                    onClick={handleVerify}
                                    disabled={!secretKey.trim() || !beneficiaryEmail.trim() || verifying}
                                    className="w-full mt-8 py-4 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 disabled:opacity-50 transition-all shadow-lg shadow-amber-100 flex items-center justify-center gap-2"
                                >
                                    {verifying ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Verifying...
                                        </>
                                    ) : (
                                        'Verify Policy'
                                    )}
                                </button>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-6">
                                <h3 className="text-xl font-bold text-amber-900 mb-4">Claimant Information</h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-amber-900 mb-2">
                                            Your Full Name *
                                        </label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 w-5 h-5" />
                                            <input
                                                type="text"
                                                className="w-full bg-white border border-amber-200 rounded-2xl pl-12 pr-5 py-4 focus:ring-4 focus:ring-amber-100 outline-none"
                                                placeholder="John Doe"
                                                value={claimantInfo.fullName}
                                                onChange={(e) => setClaimantInfo({ ...claimantInfo, fullName: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-amber-900 mb-2">
                                            Relationship to Deceased *
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full bg-white border border-amber-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-amber-100 outline-none"
                                            placeholder="e.g., Spouse, Child, Parent"
                                            value={claimantInfo.relationship}
                                            onChange={(e) => setClaimantInfo({ ...claimantInfo, relationship: e.target.value })}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-amber-900 mb-2">
                                            Email Address *
                                        </label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 w-5 h-5" />
                                            <input
                                                type="email"
                                                className="w-full bg-white border border-amber-200 rounded-2xl pl-12 pr-5 py-4 focus:ring-4 focus:ring-amber-100 outline-none"
                                                placeholder="your@email.com"
                                                value={claimantInfo.email}
                                                onChange={(e) => setClaimantInfo({ ...claimantInfo, email: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-amber-900 mb-2">
                                            Phone Number *
                                        </label>
                                        <div className="relative">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 w-5 h-5" />
                                            <input
                                                type="tel"
                                                className="w-full bg-white border border-amber-200 rounded-2xl pl-12 pr-5 py-4 focus:ring-4 focus:ring-amber-100 outline-none"
                                                placeholder="+251 ..."
                                                value={claimantInfo.phone}
                                                onChange={(e) => setClaimantInfo({ ...claimantInfo, phone: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-6">
                                <h3 className="text-xl font-bold text-amber-900 mb-4">Incident Details</h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-amber-900 mb-2">
                                            Claim Reason *
                                        </label>
                                        <select
                                            className="w-full bg-white border border-amber-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-amber-100 outline-none appearance-none"
                                            value={claimReason}
                                            onChange={(e) => {
                                                setClaimReason(e.target.value);
                                                setError("");
                                            }}
                                            disabled={submitting}
                                        >
                                            <option value="">Select a reason</option>
                                            {LIFE_CLAIM_REASONS.map(c => (
                                                <option key={c.value} value={c.value}>{c.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-amber-900 mb-2">
                                            Incident Date *
                                        </label>
                                        <div className="relative">
                                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 w-5 h-5" />
                                            <input
                                                type="date"
                                                className="w-full bg-white border border-amber-200 rounded-2xl pl-12 pr-5 py-4 focus:ring-4 focus:ring-amber-100 outline-none"
                                                value={incidentDate}
                                                onChange={(e) => {
                                                    setIncidentDate(e.target.value);
                                                    setError("");
                                                }}
                                                disabled={submitting}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-amber-900 mb-2">
                                            Hospital Name (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full bg-white border border-amber-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-amber-100 outline-none"
                                            placeholder="Hospital name"
                                            value={hospitalName}
                                            onChange={(e) => setHospitalName(e.target.value)}
                                            disabled={submitting}
                                        />
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-amber-900 mb-2">
                                            Description *
                                        </label>
                                        <textarea
                                            rows={4}
                                            className="w-full bg-white border border-amber-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-amber-100 outline-none"
                                            placeholder="Please describe the incident..."
                                            value={description}
                                            onChange={(e) => {
                                                setDescription(e.target.value);
                                                setError("");
                                            }}
                                            disabled={submitting}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="space-y-6">
                                <h3 className="text-xl font-bold text-amber-900 mb-4">Document Upload</h3>

                                <div className="space-y-6">
                                    {/* Death Certificate (Required) */}
                                    <div className="border-2 border-dashed border-amber-200 rounded-3xl p-6 text-center hover:bg-amber-50 transition-colors">
                                        <FileUp className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                                        <h4 className="font-bold text-amber-900 mb-1">Death Certificate *</h4>
                                        <p className="text-xs text-amber-600 mb-4">PDF or Image files (PNG, JPG)</p>
                                        <input
                                            type="file"
                                            className="hidden"
                                            id="death-certificate"
                                            accept=".pdf,.png,.jpg,.jpeg"
                                            onChange={(e) => handleFileChange(setDeathCertificate, e)}
                                            disabled={submitting}
                                        />
                                        <label
                                            htmlFor="death-certificate"
                                            className="inline-block px-6 py-2 bg-amber-100 text-amber-700 rounded-xl text-sm font-bold cursor-pointer hover:bg-amber-200 disabled:opacity-50"
                                        >
                                            {deathCertificate ? 'Change File' : 'Upload File'}
                                        </label>
                                        {deathCertificate && (
                                            <p className="mt-2 text-sm text-green-600 font-medium truncate">
                                                {deathCertificate.name} ({Math.round(deathCertificate.size / 1024)} KB)
                                            </p>
                                        )}
                                    </div>

                                    {/* Medical Report (Optional) */}
                                    <div className="border-2 border-dashed border-amber-200 rounded-3xl p-6 text-center hover:bg-amber-50 transition-colors">
                                        <FileUp className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                                        <h4 className="font-bold text-amber-900 mb-1">Medical Report (Optional)</h4>
                                        <p className="text-xs text-amber-600 mb-4">PDF or Image files (PNG, JPG)</p>
                                        <input
                                            type="file"
                                            className="hidden"
                                            id="medical-report"
                                            accept=".pdf,.png,.jpg,.jpeg"
                                            onChange={(e) => handleFileChange(setMedicalReport, e)}
                                            disabled={submitting}
                                        />
                                        <label
                                            htmlFor="medical-report"
                                            className="inline-block px-6 py-2 bg-amber-100 text-amber-700 rounded-xl text-sm font-bold cursor-pointer hover:bg-amber-200"
                                        >
                                            {medicalReport ? 'Change File' : 'Upload File'}
                                        </label>
                                        {medicalReport && (
                                            <p className="mt-2 text-sm text-green-600 font-medium truncate">
                                                {medicalReport.name} ({Math.round(medicalReport.size / 1024)} KB)
                                            </p>
                                        )}
                                    </div>

                                    {/* Discharge Summary (Optional) */}
                                    <div className="border-2 border-dashed border-amber-200 rounded-3xl p-6 text-center hover:bg-amber-50 transition-colors">
                                        <FileUp className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                                        <h4 className="font-bold text-amber-900 mb-1">Hospital Discharge Summary (Optional)</h4>
                                        <p className="text-xs text-amber-600 mb-4">PDF or Image files (PNG, JPG)</p>
                                        <input
                                            type="file"
                                            className="hidden"
                                            id="discharge-summary"
                                            accept=".pdf,.png,.jpg,.jpeg"
                                            onChange={(e) => handleFileChange(setDischargeSummary, e)}
                                            disabled={submitting}
                                        />
                                        <label
                                            htmlFor="discharge-summary"
                                            className="inline-block px-6 py-2 bg-amber-100 text-amber-700 rounded-xl text-sm font-bold cursor-pointer hover:bg-amber-200"
                                        >
                                            {dischargeSummary ? 'Change File' : 'Upload File'}
                                        </label>
                                        {dischargeSummary && (
                                            <p className="mt-2 text-sm text-green-600 font-medium truncate">
                                                {dischargeSummary.name} ({Math.round(dischargeSummary.size / 1024)} KB)
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Legal Declaration */}
                                <div className="p-6 bg-red-50 rounded-3xl border border-red-100 mt-8">
                                    <p className="text-sm text-red-700 font-bold mb-2">Legal Declaration</p>
                                    <p className="text-xs text-red-600 leading-relaxed">
                                        By submitting this claim, I declare that the information provided is true and accurate.
                                        Providing false information is a criminal offense and will lead to immediate rejection
                                        and potential legal action.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="mt-12 flex items-center justify-between gap-4">
                        {step > 1 && (
                            <button
                                onClick={prevStep}
                                disabled={submitting}
                                className="px-8 py-4 border-2 border-amber-200 text-amber-700 rounded-2xl font-bold hover:bg-amber-50 transition-colors flex items-center gap-2 disabled:opacity-50"
                            >
                                <ChevronLeft className="w-5 h-5" />
                                Back
                            </button>
                        )}

                        <div className="flex-1" />

                        {step < 4 ? (
                            <button
                                onClick={nextStep}
                                disabled={!canProceed()}
                                className="px-10 py-4 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 disabled:opacity-50 transition-all shadow-lg shadow-amber-200 flex items-center gap-2"
                            >
                                Continue
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmitClaim}
                                disabled={!canProceed() || submitting}
                                className="px-10 py-4 bg-amber-600 text-white rounded-2xl font-bold hover:bg-amber-700 disabled:opacity-50 transition-all shadow-lg shadow-amber-200 flex items-center gap-2"
                            >
                                {submitting ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    'Submit Claim'
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <footer className="mt-10 text-center">
                <p className="text-amber-500 text-sm font-medium">Secure Claim Portal</p>
            </footer>

            {/* Exit Confirmation Modal */}
            {showExitConfirm && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-xl max-w-sm w-full p-8 border border-amber-100 animate-in fade-in zoom-in duration-300">
                        <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
                            <XCircle className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-amber-900 mb-2">
                            Leave claim submission?
                        </h3>
                        <p className="text-sm text-amber-700 mb-8 leading-relaxed">
                            Your progress will be lost if you leave this page.
                            Are you sure you want to exit?
                        </p>

                        <div className="flex gap-4">
                            <button
                                onClick={() => setShowExitConfirm(false)}
                                className="flex-1 py-4 border-2 border-amber-200 text-amber-700 rounded-2xl font-bold hover:bg-amber-50 transition-colors"
                            >
                                Stay
                            </button>

                            <button
                                onClick={() => navigate('/')}
                                className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-100"
                            >
                                Exit
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PublicClaimWizard;