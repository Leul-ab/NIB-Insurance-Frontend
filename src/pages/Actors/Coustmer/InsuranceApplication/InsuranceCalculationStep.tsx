import React, { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import StepProgress from "../../../../reusable/UI/StepProgress";
import { useInsuranceApplication } from "../../../../context/InsuranceApplicationContext";
import { useLifeInsurance } from "../../../../context/LifeInsuranceContext";
import { DollarSign, Hexagon, CheckCircle2, AlertCircle, RefreshCw, Car, Heart } from "lucide-react";
import { confirmMotorInsurance } from "../../../../api/Coustomer/applications/motorInsuranceApi";
import { lifeApiService } from "../../../../api/Coustomer/applications/lifeApi";

// Generic coverage options that can work for both
const GENERIC_COVERAGE_OPTIONS = [
  {
    key: "enhancedProtection",
    label: "Enhanced Protection",
    description: "Additional coverage for unexpected circumstances.",
    cost: 120
  },
  {
    key: "accidentCover",
    label: "Accident Cover",
    description: "Protection against accidental damages or injuries.",
    cost: 100
  },
  {
    key: "emergencyAssistance",
    label: "Emergency Assistance",
    description: "24/7 emergency support and assistance services.",
    cost: 80
  },
  {
    key: "personalLiability",
    label: "Personal Liability",
    description: "Covers damages to others' property or person.",
    cost: 90
  }
] as const;

// Insurance type specific options
const getInsuranceSpecificOptions = (insuranceType: 'motor' | 'life') => {
  if (insuranceType === 'motor') {
    return {
      coverageOptions: [
        {
          key: "motorTheft",
          label: "Motor Theft Protection",
          description: "Covers loss or damage if your vehicle is stolen.",
          cost: 100
        },
        {
          key: "naturalDisaster",
          label: "Natural Disaster Shield",
          description: "Protects against floods, storms, earthquakes, and more.",
          cost: 120
        }
      ],
      themeColor: "#FFC107",
      themeClass: "yellow" as const,
      icon: Car
    };
  } else {
    return {
      coverageOptions: [
        {
          key: "criticalIllness",
          label: "Critical Illness Cover",
          description: "Lump sum payment on diagnosis of critical illness.",
          cost: 150
        },
        {
          key: "hospitalization",
          label: "Hospitalization Benefit",
          description: "Daily cash benefit for hospital stays.",
          cost: 80
        }
      ],
      themeColor: "#EF4444",
      themeClass: "red" as const,
      icon: Heart
    };
  }
};

const InsuranceCalculationStep: React.FC = () => {
  const navigate = useNavigate();
  const {
    personalInfo,
    carInfo,
    coverages,
    setCoverages,
    setCalculationTotals,
    backendApplicationData,
    setBackendApplicationData,
    setFinanceDecision
  } = useInsuranceApplication();

  const {
    lifeInfo,
    backendLifeApplicationData,
    setBackendLifeApplicationData
  } = useLifeInsurance();

  const [sendingToFinance, setSendingToFinance] = useState(false);
  const [gettingPreview, setGettingPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<any>(null);
  const [insuranceType, setInsuranceType] = useState<'motor' | 'life' | null>(null);

  // Determine insurance type and get preview data
  useEffect(() => {
    const determineInsuranceType = () => {
      console.log("🔄 [DEBUG] Determining insurance type...");
      console.log("   - personalInfo.categoryName:", personalInfo?.categoryName);
      console.log("   - lifeInfo present:", !!lifeInfo);
      console.log("   - carInfo present:", !!carInfo);
      console.log("   - backendApplicationData present:", !!backendApplicationData);
      console.log("   - backendLifeApplicationData present:", !!backendLifeApplicationData);

      const categoryName = personalInfo?.categoryName?.toLowerCase() || "";
      const isLifeByContext = !!lifeInfo || categoryName.includes("life") || categoryName.includes("health");
      const isMotorByContext = !!carInfo || categoryName.includes("motor") || categoryName.includes("car") || categoryName.includes("vehicle");

      // 1. Check if we have life data already previewed OR we are clearly in the life flow
      if (backendLifeApplicationData || (isLifeByContext && !isMotorByContext)) {
        console.log("🎯 [DEBUG] Identified as LIFE flow");
        setInsuranceType('life');
        if (backendLifeApplicationData) {
          setPreviewData(backendLifeApplicationData);
        }
        return;
      }

      // 2. Check if we have motor data already previewed OR we are clearly in the motor flow
      if (backendApplicationData || isMotorByContext) {
        console.log("🎯 [DEBUG] Identified as MOTOR flow");
        setInsuranceType('motor');
        if (backendApplicationData) {
          console.log("🔍 [DEBUG] RAW Motor backendApplicationData:", JSON.stringify(backendApplicationData, null, 2));
          setPreviewData(backendApplicationData);
        }
        return;
      }

      // 3. Fallbacks if detection is ambiguous
      if (lifeInfo) {
        setInsuranceType('life');
      } else if (carInfo) {
        setInsuranceType('motor');
      }
    };

    determineInsuranceType();
  }, [backendApplicationData, backendLifeApplicationData, lifeInfo, personalInfo, carInfo]);

  // Get preview for life insurance if needed
  useEffect(() => {
    const getLifePreview = async () => {
      if (insuranceType === 'life' && lifeInfo && !backendLifeApplicationData && !previewData) {
        setGettingPreview(true);
        try {
          const previewRequest = {
            CategoryId: lifeInfo.categoryId!,
            SubCategoryId: lifeInfo.subCategoryId!,
            Age: lifeInfo.age,
            Height: lifeInfo.height,
            Weight: lifeInfo.weight,
            Message: lifeInfo.message || "string",
            LifeInsuranceType: lifeInfo.lifeInsuranceType!
          };

          const response = await lifeApiService.previewLifeApplication(previewRequest);
          setPreviewData(response);
        } catch (error) {
          console.error("Life preview failed:", error);
          setError("Failed to get insurance preview. Please try again.");
        } finally {
          setGettingPreview(false);
        }
      }
    };

    getLifePreview();
  }, [insuranceType, lifeInfo, backendLifeApplicationData, previewData]);

  if (!personalInfo) {
    return <Navigate to="/apply/personal-info" replace />;
  }

  if (!insuranceType) {
    return (
      <div className="min-h-screen bg-gray-50 py-10 px-4 md:px-8">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl border border-gray-200 p-6 md:p-10">
          <StepProgress currentStep={3} />

          <header className="mb-8">
            <p className="text-sm text-gray-600 font-semibold uppercase tracking-wide">Step 3 of 3</p>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">Loading...</h1>
            <p className="text-gray-700 mt-2">
              Determining insurance type and calculating premium...
            </p>
          </header>

          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500" />
          </div>
        </div>
      </div>
    );
  }

  // Get insurance-specific configuration
  const insuranceConfig = getInsuranceSpecificOptions(insuranceType);
  const allCoverageOptions = [...GENERIC_COVERAGE_OPTIONS, ...insuranceConfig.coverageOptions];

  // Calculate totals
  const basePrice = insuranceType === 'motor'
    ? (previewData as any)?.calculatedPremium || 0
    : (previewData as any)?.lifePrice || 0;

  const optionalTotal = allCoverageOptions.reduce((sum, option) => {
    if (coverages[option.key as keyof typeof coverages]) {
      return sum + option.cost;
    }
    return sum;
  }, 0);

  const total = basePrice + optionalTotal;

  const handleCoverageChange = (key: string) => {
    setCoverages({
      ...coverages,
      [key]: !coverages[key as keyof typeof coverages]
    });
  };

  const handleConfirm = async () => {
    if (!previewData?.applicationId) {
      setError("No application data available. Please go back and resubmit your information.");
      return;
    }

    try {
      setSendingToFinance(true);
      setError(null);
      setSuccessMessage(null);

      if (insuranceType === 'motor') {
        console.log("Confirming motor application...");
        const confirmedData = await confirmMotorInsurance(previewData.applicationId);
        console.log("Motor application confirmed:", confirmedData);
        setBackendApplicationData(confirmedData);

        if (confirmedData.status === "Pending" || confirmedData.status === "Submitted") {
          setSuccessMessage("✅ Your motor insurance application has been successfully submitted!");
        } else {
          setError(`Application status is "${confirmedData.status}". Please contact support.`);
          return;
        }

        // Save calculation totals to context
        setCalculationTotals({
          basePrice,
          optionalTotal,
          total: basePrice + optionalTotal
        });

        setFinanceDecision("pending");

        // Navigate to payment after 2 seconds
        setTimeout(() => {
          navigate("/insurance/apply/payment");
        }, 2000);
      } else if (insuranceType === 'life') {
        console.log("Confirming life application...");
        console.log("🛠️ Calling confirmLifeApplication with ID:", previewData.applicationId);
        const confirmedData = await lifeApiService.confirmLifeApplication(previewData.applicationId);
        console.log("Life application confirmed:", confirmedData);
        setBackendLifeApplicationData(confirmedData);

        if (confirmedData.status === "Pending" || confirmedData.status === "Submitted") {
          setSuccessMessage("✅ Your life insurance application has been successfully submitted!");
        } else {
          setError(`Application status is "${confirmedData.status}". Please contact support.`);
          return;
        }

        // Save calculation totals to context
        setCalculationTotals({
          basePrice,
          optionalTotal,
          total: basePrice + optionalTotal
        });

        setFinanceDecision("pending");

        // Navigate to payment after 2 seconds
        setTimeout(() => {
          navigate("/insurance/apply/payment");
        }, 2000);
      }

    } catch (error: any) {
      console.error("Error confirming application: ", error);

      if (error.message?.includes("network") || error.message?.includes("fetch")) {
        setError("Network error. Please check your internet connection and try again.");
      } else if (error.response?.status === 401) {
        setError("Session expired. Please log in again.");
      } else if (error.response?.status === 403) {
        setError("You don't have permission to submit this application.");
      } else if (error.response?.status === 404) {
        setError("Application not found. Please go back and resubmit your information.");
      } else if (error.response?.status === 500) {
        setError("Server error. Please try again in a few minutes or contact support.");
      } else {
        setError(error.message || "Failed to submit your application. Please try again.");
      }
    } finally {
      setSendingToFinance(false);
    }
  };

  // Helper functions to get theme classes


  const getBorderClass = () => {
    if (insuranceConfig.themeClass === 'red') return 'border-red-200';
    if (insuranceConfig.themeClass === 'yellow') return 'border-[#FFE082]';
    return 'border-gray-200';
  };

  const getButtonClass = () => {
    if (insuranceConfig.themeClass === 'red') return 'bg-red-600 text-white hover:bg-red-700';
    if (insuranceConfig.themeClass === 'yellow') return 'bg-[#FFC107] text-black hover:bg-[#FFB300]';
    return 'bg-gray-600 text-white hover:bg-gray-700';
  };

  const getTextClass = () => {
    if (insuranceConfig.themeClass === 'red') return 'text-red-600';
    if (insuranceConfig.themeClass === 'yellow') return 'text-[#FFC107]';
    return 'text-gray-600';
  };

  const getSidebarClass = () => {
    if (insuranceConfig.themeClass === 'red') return 'border-red-300 bg-red-50';
    if (insuranceConfig.themeClass === 'yellow') return 'border-[#FFC107] bg-[#FFF8E1]';
    return 'border-gray-300 bg-gray-50';
  };

  const getIconColor = () => {
    if (insuranceConfig.themeClass === 'red') return 'text-red-500';
    if (insuranceConfig.themeClass === 'yellow') return 'text-[#FFC107]';
    return 'text-gray-600';
  };

  return (
    <div className="min-h-screen py-10 px-4 md:px-8 bg-gradient-to-br from-amber-50 via-white to-amber-50">
      <div className={`max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl border ${getBorderClass()} p-6 md:p-10`}>
        <StepProgress currentStep={insuranceType === 'life' ? 4 : 3} insuranceType={insuranceType} />

        <header className="mb-8">
          <p className={`text-sm font-semibold uppercase tracking-wide ${getTextClass()}`}>
            Step {insuranceType === 'life' ? '4' : '3'} of {insuranceType === 'life' ? '4' : '3'}
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">
            {insuranceType === 'motor' ? 'Motor' : 'Life'} Insurance Calculation
          </h1>
          <p className="text-gray-700 mt-2">
            Review your insurance details, select optional coverages, and confirm your application.
          </p>
        </header>

        {/* Loading State for Life Preview */}
        {gettingPreview && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
            <p className="text-blue-700">Calculating your life insurance premium...</p>
          </div>
        )}

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <p className="text-green-700">{successMessage}</p>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <div>
              <p className="text-red-700 font-medium mb-1">Submission Failed</p>
              <p className="text-red-600">{error}</p>
            </div>
          </div>
        )}

        {previewData ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Application Summary */}
              <section className={`border rounded-2xl p-6 space-y-4 bg-white ${getBorderClass()}`}>
                <div className="flex items-center gap-3">
                  <insuranceConfig.icon className={`w-5 h-5 ${getIconColor()}`} />
                  <h2 className="text-lg font-semibold text-gray-900">Application Summary</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                  <div>
                    <p className="font-semibold">Applicant</p>
                    <p>{previewData.clientFullName || personalInfo.fullName}</p>
                    <p className="text-xs text-gray-500">{previewData.clientEmail || personalInfo.email}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Contact</p>
                    <p>{previewData.clientPhoneNumber || personalInfo.phoneNumber}</p>
                    <p className="text-xs text-gray-500">ID: {previewData.clientNationalIdOrPassport || personalInfo.nationalId}</p>
                  </div>
                  {previewData.categoryName && (
                    <>
                      <div>
                        <p className="font-semibold">Category</p>
                        <p>{previewData.categoryName}</p>
                      </div>
                      <div>
                        <p className="font-semibold">Subcategory</p>
                        <p>{previewData.subCategoryName}</p>
                      </div>
                    </>
                  )}
                </div>
              </section>

              {/* Insurance-specific details */}
              {insuranceType === 'motor' && (
                <section className={`border rounded-2xl p-6 space-y-4 bg-white ${insuranceConfig.themeClass === 'yellow' ? 'border-[#FFE082]' : 'border-gray-200'}`}>
                  <div className="flex items-center gap-3">
                    <Car className="w-5 h-5 text-[#FFC107]" />
                    <h2 className="text-lg font-semibold text-gray-900">Vehicle Information</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                    <div>
                      <p className="font-semibold">Model & Year</p>
                      <p>{previewData.model}</p>
                      <p>Year: {previewData.yearOfManufacture}</p>
                    </div>
                    <div>
                      <p className="font-semibold">Plate Number</p>
                      <p>{previewData.plateNumber}</p>
                    </div>
                  </div>
                </section>
              )}

              {insuranceType === 'life' && (
                <section className={`border rounded-2xl p-6 space-y-4 bg-white ${insuranceConfig.themeClass === 'red' ? 'border-red-200' : 'border-gray-200'}`}>
                  <div className="flex items-center gap-3">
                    <Heart className="w-5 h-5 text-red-500" />
                    <h2 className="text-lg font-semibold text-gray-900">Life Insurance Details</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                    <div>
                      <p className="font-semibold">Age</p>
                      <p>{previewData.age} years</p>
                    </div>
                    <div>
                      <p className="font-semibold">Height & Weight</p>
                      <p>{previewData.height} cm / {previewData.weight} kg</p>
                    </div>
                  </div>
                </section>
              )}

              {/* Optional Coverages */}
              <section className={`border rounded-2xl p-6 space-y-4 bg-white ${getBorderClass()}`}>
                <div className="flex items-center gap-3">
                  <Hexagon className={`w-5 h-5 ${getIconColor()}`} />
                  <h2 className="text-lg font-semibold text-gray-900">Optional Coverages</h2>
                </div>
                <p className="text-sm text-gray-700 mb-4">Select additional coverage options to enhance your insurance policy.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allCoverageOptions.map((option) => (
                    <label
                      key={option.key}
                      className={`border rounded-2xl p-4 flex items-center gap-3 cursor-pointer transition-colors ${coverages[option.key as keyof typeof coverages]
                        ? insuranceConfig.themeClass === 'red' ? "border-red-300 bg-red-50" : insuranceConfig.themeClass === 'yellow' ? "border-[#FFC107] bg-[#FFF8E1]" : "border-gray-300 bg-gray-50"
                        : insuranceConfig.themeClass === 'red' ? "border-red-200 hover:border-red-300" : insuranceConfig.themeClass === 'yellow' ? "border-[#FFE082] hover:border-[#FFC107]" : "border-gray-200 hover:border-gray-300"
                        }`}
                    >
                      <input
                        type="checkbox"
                        checked={coverages[option.key as keyof typeof coverages]}
                        onChange={() => handleCoverageChange(option.key)}
                        className={`h-5 w-5 rounded ${getIconColor()}`}
                      />
                      <div>
                        <p className="font-semibold text-gray-900">{option.label}</p>
                        <p className="text-sm text-gray-700">{option.description}</p>
                        <p className={`text-xs font-semibold mt-1 ${getTextClass()}`}>Adds ${option.cost}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </section>
            </div>

            {/* Premium Calculation Sidebar */}
            <aside className={`border rounded-2xl p-6 space-y-5 h-fit ${getSidebarClass()}`}>
              <div className="flex items-center gap-2 text-gray-900">
                <DollarSign className={`w-5 h-5 ${getIconColor()}`} />
                <h3 className="text-lg font-semibold">Premium Calculation</h3>
              </div>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex justify-between">
                  <span>Base Premium</span>
                  <div className="text-right">
                    <strong>${basePrice.toLocaleString()}</strong>
                    <p className="text-xs text-green-600">✓ System calculated</p>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span>Optional Coverages</span>
                  <strong>${optionalTotal.toLocaleString()}</strong>
                </div>
                <div className={`h-px ${insuranceConfig.themeClass === 'red' ? 'bg-red-300' : insuranceConfig.themeClass === 'yellow' ? 'bg-[#FFD54F]' : 'bg-gray-300'}`} />
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>Total Premium</span>
                  <span>${total.toLocaleString()}</span>
                </div>
                <p className="text-xs text-gray-600">* Optional coverages can be customized later with a finance officer.</p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleConfirm}
                  className={`w-full py-3 rounded-2xl font-semibold text-sm transition-colors ${getButtonClass()}`}
                  disabled={sendingToFinance || successMessage !== null || gettingPreview}
                >
                  {sendingToFinance ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin inline mr-2" />
                      Submitting Application...
                    </>
                  ) : insuranceType === 'life' ? "Confirm & Submit Application" : "Confirm Application"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (insuranceType === 'motor') {
                      navigate("/apply/car-info");
                    } else if (insuranceType === 'life') {
                      navigate("/apply/beneficiary");
                    } else {
                      navigate("/apply/personal-info");
                    }
                  }}
                  className={`w-full py-3 rounded-2xl border font-semibold text-sm hover:bg-white transition-colors ${insuranceConfig.themeClass === 'red' ? 'border-red-300 text-red-700' : insuranceConfig.themeClass === 'yellow' ? 'border-[#FFC107] text-gray-900' : 'border-gray-300 text-gray-700'}`}
                  disabled={sendingToFinance || gettingPreview}
                >
                  Back to {insuranceType === 'motor' ? 'Car Info' : 'Beneficiaries'}
                </button>
              </div>

              {/* Application Details */}
              <div className={`mt-4 pt-4 border-t ${getBorderClass()}`}>
                <p className="text-xs font-semibold text-gray-900">Application Details</p>
                <p className="text-xs text-gray-500 truncate">ID: {previewData.applicationId}</p>
                <p className="text-xs text-gray-500">Status: <span className="font-medium text-yellow-600">Preview</span></p>
              </div>
            </aside>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4" />
            <p className="text-gray-600">Loading insurance details...</p>
          </div>
        )}
      </div>

      {sendingToFinance && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 flex flex-col items-center gap-3">
            <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${insuranceConfig.themeClass === 'red' ? 'border-red-500' : insuranceConfig.themeClass === 'yellow' ? 'border-[#FFC107]' : 'border-gray-600'}`} />
            <p className="text-gray-900 font-semibold">Submitting Application...</p>
            <p className="text-sm text-gray-600">Please don't close this window</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default InsuranceCalculationStep;
 