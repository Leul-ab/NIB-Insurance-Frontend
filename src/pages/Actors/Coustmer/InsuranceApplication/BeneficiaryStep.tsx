import React, { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { User, Phone, Mail, FileText, Plus, CheckCircle2, AlertCircle, RefreshCw, ChevronRight } from "lucide-react";
import StepProgress from "../../../../reusable/UI/StepProgress";
import { useLifeInsurance } from "../../../../context/LifeInsuranceContext";
import { useInsuranceApplication } from "../../../../context/InsuranceApplicationContext";
import { lifeApiService, type BeneficiaryRequest } from "../../../../api/Coustomer/applications/lifeApi";

const relationOptions = [
    "Spouse",
    "Child",
    "Parent",
    "Sibling",
    "Other"
];

const BeneficiaryStep: React.FC = () => {
    const navigate = useNavigate();
    const { backendLifeApplicationData } = useLifeInsurance();
    useInsuranceApplication(); // Removed setFinanceDecision as it's unused

    const [beneficiaries, setBeneficiaries] = useState<any[]>([]);
    const [showForm, setShowForm] = useState(true);
    const [formData, setFormData] = useState({
        name: "",
        relation: "",
        phoneNumber: "",
        email: "",
        nationalIdFile: null as File | null
    });

    const [submitting, setSubmitting] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    if (!backendLifeApplicationData) {
        return <Navigate to="/apply/life-info" replace />;
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFormData(prev => ({ ...prev, nationalIdFile: e.target.files![0] }));
        }
    };

    const handleAddBeneficiary = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.nationalIdFile || !formData.name || !formData.relation) {
            setError("Please fill in all required fields and upload the National ID file.");
            return;
        }

        setSubmitting(true);
        setError(null);

        try {
            const request: BeneficiaryRequest = {
                Name: formData.name,
                Relation: formData.relation,
                PhoneNumber: formData.phoneNumber,
                Email: formData.email,
                NationalIdFile: formData.nationalIdFile
            };

            const result = await lifeApiService.addBeneficiary(backendLifeApplicationData.applicationId, request);

            setBeneficiaries(prev => [...prev, result]);
            setFormData({
                name: "",
                relation: "",
                phoneNumber: "",
                email: "",
                nationalIdFile: null
            });
            setShowForm(false);
            setSuccess("Beneficiary added successfully!");
            setTimeout(() => setSuccess(null), 3000);
        } catch (err: any) {
            console.error("Failed to add beneficiary:", err);
            setError(err.response?.data?.message || "Failed to add beneficiary. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmApplication = async () => {
        if (beneficiaries.length === 0) {
            setError("Please add at least one beneficiary before proceeding.");
            return;
        }

        setConfirming(true);
        setError(null);

        try {
            // We don't confirm here anymore, we just navigate to Calculation (Step 4)
            // The application is already in 'Draft' state from the info step
            navigate("/apply/insurance-calculation");
        } catch (err: any) {
            console.error("Failed to proceed:", err);
            setError("Failed to proceed. Please try again.");
        } finally {
            setConfirming(false);
        }
    };

    return (
        <div className="min-h-screen py-10 px-4 md:px-8 bg-gradient-to-br from-red-50 via-white to-red-50">
            <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl border border-red-100 p-6 md:p-10">
                <StepProgress currentStep={3} insuranceType="life" />

                <header className="mb-8">
                    <p className="text-sm font-semibold uppercase tracking-wide text-red-600">
                        Step 3 of 4: Beneficiaries
                    </p>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">
                        Add Beneficiaries
                    </h1>
                    <p className="text-gray-700 mt-2">
                        Please add at least one beneficiary who will receive the insurance benefits.
                    </p>
                </header>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 animate-shake">
                        <AlertCircle className="w-5 h-5 text-red-500" />
                        <p className="text-red-700">{error}</p>
                    </div>
                )}

                {success && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        <p className="text-green-700">{success}</p>
                    </div>
                )}

                <div className="space-y-6">
                    {/* List of already added beneficiaries */}
                    {beneficiaries.length > 0 && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5 text-green-500" />
                                Added Beneficiaries
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {beneficiaries.map((b, idx) => (
                                    <div key={idx} className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex justify-between items-start">
                                        <div>
                                            <p className="font-bold text-gray-900">{b.name}</p>
                                            <p className="text-sm text-gray-600">{b.relation}</p>
                                            <p className="text-xs text-gray-500 mt-1">{b.email}</p>
                                        </div>
                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                                            Added
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Add beneficiary form */}
                    {showForm ? (
                        <div className="bg-red-50/50 border border-red-100 rounded-3xl p-6 md:p-8 space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold text-gray-900">New Beneficiary</h2>
                                <button
                                    onClick={() => setShowForm(false)}
                                    className="text-gray-500 hover:text-red-600 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>

                            <form onSubmit={handleAddBeneficiary} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                        <User className="w-4 h-4 text-red-500" /> Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="w-full border border-red-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-300 outline-none transition-all"
                                        placeholder="John Doe"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Relation *</label>
                                    <select
                                        name="relation"
                                        required
                                        value={formData.relation}
                                        onChange={handleInputChange}
                                        className="w-full border border-red-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-300 outline-none transition-all"
                                    >
                                        <option value="">Select Relation</option>
                                        {relationOptions.map(opt => (
                                            <option key={opt} value={opt}>{opt}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                        <Phone className="w-4 h-4 text-red-500" /> Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        name="phoneNumber"
                                        value={formData.phoneNumber}
                                        onChange={handleInputChange}
                                        className="w-full border border-red-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-300 outline-none transition-all"
                                        placeholder="0912345678"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                        <Mail className="w-4 h-4 text-red-500" /> Email Address
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className="w-full border border-red-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-300 outline-none transition-all"
                                        placeholder="john@example.com"
                                    />
                                </div>

                                <div className="md:col-span-2 space-y-1">
                                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-red-500" /> National ID / Passport Copy *
                                    </label>
                                    <div className="relative group">
                                        <input
                                            type="file"
                                            required
                                            accept="image/*,.pdf"
                                            onChange={handleFileChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        <div className="border-2 border-dashed border-red-200 rounded-xl p-6 flex flex-col items-center justify-center bg-white group-hover:border-red-400 transition-all">
                                            <Plus className="w-8 h-8 text-red-400 mb-2" />
                                            <p className="text-sm text-gray-600 font-medium">
                                                {formData.nationalIdFile ? formData.nationalIdFile.name : "Click to upload ID document"}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">PNG, JPG or PDF up to 5MB</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="md:col-span-2 pt-4">
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 transition-all disabled:bg-red-300"
                                    >
                                        {submitting ? (
                                            <RefreshCw className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                <Plus className="w-5 h-5" />
                                                Add This Beneficiary
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-4 py-6">
                            <button
                                onClick={() => setShowForm(true)}
                                className="flex items-center gap-2 text-red-600 font-semibold hover:text-red-700 transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                                Add Another Beneficiary
                            </button>
                        </div>
                    )}

                    <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row gap-4">
                        <button
                            onClick={handleConfirmApplication}
                            disabled={confirming || beneficiaries.length === 0 || showForm}
                            className="flex-1 bg-gray-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:bg-gray-400 disabled:cursor-not-allowed group"
                        >
                            {confirming ? (
                                <RefreshCw className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    Continue to Review & Calculation
                                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                        <button
                            onClick={() => navigate("/apply/life-info")}
                            disabled={confirming || submitting}
                            className="px-8 py-4 border border-gray-200 text-gray-700 rounded-2xl font-bold hover:bg-gray-50 transition-all"
                        >
                            Back to Life Info
                        </button>
                    </div>
                </div>
            </div>

            {/* Loading Modal overlay */}
            {confirming && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 flex flex-col items-center gap-4 shadow-2xl">
                        <div className="relative">
                            <div className="absolute inset-0 animate-ping rounded-full bg-red-100 opacity-75"></div>
                            <div className="relative bg-red-50 p-4 rounded-full">
                                <RefreshCw className="w-8 h-8 text-red-600 animate-spin" />
                            </div>
                        </div>
                        <div className="text-center">
                            <h3 className="text-xl font-bold text-gray-900">Processing</h3>
                            <p className="text-gray-600">Preparing your insurance calculation...</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BeneficiaryStep;
