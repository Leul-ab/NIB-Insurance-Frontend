import React, { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import StepProgress from "../../../../reusable/UI/StepProgress";
import { useInsuranceApplication } from "../../../../context/InsuranceApplicationContext";
import { useLifeInsurance, type LifeInfo } from "../../../../context/LifeInsuranceContext";
import { getCustomerCategories } from "../../../../api/Coustomer/Catagory/customerCategoryApi";
import { getSubcategoriesByCategory } from "../../../../api/Coustomer/Catagory/customerSubcategoryApi";
import { lifeApiService } from "../../../../api/Coustomer/applications/lifeApi";

// Example dropdown options
const lifeInsuranceTypeOptions = ["FullLife", "HalfLife"];

const LifeInfoStep: React.FC = () => {
  const navigate = useNavigate();
  const { personalInfo } = useInsuranceApplication();
  const { lifeInfo: contextLifeInfo, setLifeInfo, setBackendLifeApplicationData } = useLifeInsurance();

  const [loadingConfig, setLoadingConfig] = useState(true);
  const [configError, setConfigError] = useState<string | null>(null);

  // Initialize form with context data or defaults (IDs will be set after fetch)
  const [form, setForm] = useState<LifeInfo>(() => ({
    age: contextLifeInfo?.age ?? 0,
    height: contextLifeInfo?.height ?? 0,
    weight: contextLifeInfo?.weight ?? 0,
    lifeInsuranceType: contextLifeInfo?.lifeInsuranceType ?? "FullLife",
    categoryId: contextLifeInfo?.categoryId ?? "",
    subCategoryId: contextLifeInfo?.subCategoryId ?? "",
    message: contextLifeInfo?.message ?? ""
  }));

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Fetch Category and Subcategory dynamically
  useEffect(() => {
    const fetchConfiguration = async () => {
      // If we already have IDs from context, we might skip or re-validate.
      // For now, let's ensure we have valid IDs from the backend.
      if (form.categoryId && form.subCategoryId) {
        setLoadingConfig(false);
        return;
      }

      try {
        setLoadingConfig(true);
        // 1. Fetch Main Categories
        const categories = await getCustomerCategories();

        // Find "Life" category (case-insensitive)
        const lifeCategory = categories.find(c =>
          c.name.toLowerCase().includes("life") ||
          c.name.toLowerCase().includes("health") // Fallback if Life is grouped with Health
        );

        if (!lifeCategory) {
          throw new Error("Life Insurance category not found in system.");
        }

        // 2. Fetch Subcategories for this category
        const subcategories = await getSubcategoriesByCategory(lifeCategory.id);

        // Try to find a default subcategory (e.g., General Life, or just the first one)
        // You might want to let the user select this, but for now we default to the first valid one
        // to maintain the existing flow.
        const defaultSub = subcategories.length > 0 ? subcategories[0] : null;

        if (!defaultSub) {
          throw new Error("No subcategories found for Life Insurance.");
        }

        console.log("👉 Life Config Loaded:", {
          category: lifeCategory,
          subcategory: defaultSub
        });

        setForm(prev => ({
          ...prev,
          categoryId: lifeCategory.id,
          subCategoryId: defaultSub.id
        }));

      } catch (err: any) {
        console.error("Failed to load life insurance configuration:", err);
        setConfigError(err.message || "Failed to load insurance configuration.");
      } finally {
        setLoadingConfig(false);
      }
    };

    fetchConfiguration();
  }, [form.categoryId, form.subCategoryId]);


  const handleChange = (field: keyof LifeInfo, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]:
        field === "age" ||
          field === "height" ||
          field === "weight" ||
          field === "coverageAmount" ||
          field === "policyTermYears"
          ? Number(value)
          : value
    }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const requiredFields: Array<keyof LifeInfo> = [
      "age",
      "height",
      "weight",
      "lifeInsuranceType",
      "categoryId",
      "subCategoryId"
    ];

    const newErrors: Record<string, string> = {};

    requiredFields.forEach((field) => {
      const value = form[field];
      if (
        value === "" ||
        value === undefined ||
        value === null ||
        (typeof value === "number" && value <= 0)
      ) {
        if (field === "categoryId" || field === "subCategoryId") {
          newErrors["config"] = "System configuration missing. Please refresh.";
        } else {
          newErrors[field] = "This field is required";
        }
      }
    });

    // Additional validation for age
    if (form.age < 18) {
      newErrors.age = "Minimum age is 18";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      // 1. Save life info to context
      setLifeInfo(form);

      // 2. Create/Preview the application on backend to get an applicationId
      // This is required before we can add beneficiaries
      const previewRequest = {
        CategoryId: form.categoryId!,
        SubCategoryId: form.subCategoryId!,
        Age: form.age,
        Height: form.height,
        Weight: form.weight,
        Message: form.message || "string",
        LifeInsuranceType: form.lifeInsuranceType!
      };

      console.log("Creating/Previewing life application from Info Step...");
      const response = await lifeApiService.previewLifeApplication(previewRequest);
      setBackendLifeApplicationData(response);

      // 3. Navigate to beneficiary step
      navigate("/apply/beneficiary");
    } catch (error: any) {
      console.error("Failed to save life information:", error);
      alert(error.response?.data?.message || "Failed to save information. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // if personal info not filled, bounce back
  if (!personalInfo) {
    return <Navigate to="/insurance/apply/personal" replace />;
  }

  if (loadingConfig) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">Loading Configuration...</h2>
          <p className="text-gray-500">Please wait while we set up the application.</p>
        </div>
      </div>
    );
  }

  if (configError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md text-center border-l-4 border-red-500">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Configuration Error</h2>
          <p className="text-gray-600 mb-6">{configError}</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition"
            >
              Refresh Page
            </button>
            <button
              onClick={() => navigate("/insurance/apply/personal")}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 py-10 px-4 md:px-8">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-xl border border-green-100 p-6 md:p-10">
        <StepProgress currentStep={2} insuranceType="life" />

        <header className="mb-8">
          <p className="text-sm text-green-600 font-semibold uppercase tracking-wide">
            Step 2 of 4
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-green-900 mt-2">
            Life Insurance Details
          </h1>
          <p className="text-green-700 mt-2">
            Provide your life insurance details to proceed.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Info */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                label: "Age",
                field: "age",
                type: "number",
                min: 18
              },
              {
                label: "Height (cm)",
                field: "height",
                type: "number"
              },
              {
                label: "Weight (kg)",
                field: "weight",
                type: "number"
              }
            ].map(({ label, field, type, min }) => (
              <div key={field}>
                <label className="text-sm font-medium text-green-900 mb-1 block">
                  {label} *
                </label>
                <input
                  type={type}
                  value={form[field as keyof LifeInfo] as string | number}
                  onChange={(e) => handleChange(field as keyof LifeInfo, e.target.value)}
                  min={min}
                  className="w-full border border-green-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-300"
                />
                {errors[field] && (
                  <p className="text-xs text-red-600 mt-1">{errors[field]}</p>
                )}
              </div>
            ))}
          </section>

          {/* Life Insurance Type */}
          <section>
            <label className="text-sm font-medium text-green-900 mb-1 block">
              Life Insurance Type *
            </label>
            <div className="flex space-x-4">
              {lifeInsuranceTypeOptions.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleChange("lifeInsuranceType", type)}
                  className={`px-6 py-3 rounded-2xl border font-semibold text-sm transition-colors ${form.lifeInsuranceType === type
                    ? "bg-green-600 text-white border-green-600"
                    : "bg-white text-green-700 border-green-200 hover:bg-green-50"
                    }`}
                >
                  {type === "FullLife" ? "Full Life" : "Half Life"}
                </button>
              ))}
            </div>
            {errors.lifeInsuranceType && (
              <p className="text-xs text-red-600 mt-1">{errors.lifeInsuranceType}</p>
            )}
          </section>

          {/* Message */}
          <div>
            <label className="text-sm font-medium text-green-900 mb-1 block">
              Additional Message (Optional)
            </label>
            <textarea
              value={form.message}
              onChange={(e) => handleChange("message", e.target.value)}
              rows={3}
              className="w-full border border-green-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-300"
              placeholder="Any additional information..."
            />
          </div>

          {errors.config && (
            <div className="p-3 bg-red-100 border border-red-300 rounded-lg text-red-700 text-sm">
              {errors.config}
            </div>
          )}

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => navigate("/insurance/apply/personal")}
              className="px-6 py-3 rounded-2xl border border-green-200 text-green-700 font-semibold text-sm hover:bg-green-50 transition-colors"
            >
              Back to Personal Info
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-2xl bg-green-600 text-white font-semibold text-sm hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              disabled={submitting || loadingConfig || !!configError}
            >
              {submitting ? "Saving..." : "Continue to Beneficiaries"}
            </button>
          </div>
        </form>
      </div>

      {/* Loading Overlay */}
      {submitting && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500" />
            <p className="text-green-800 font-semibold">Creating application...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LifeInfoStep;