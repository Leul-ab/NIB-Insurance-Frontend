import React, { useEffect, useState, useRef } from "react";
import { getCategories } from "../../../../api/Admin/categoriesApi";
import { addSubCategory, updateSubCategory, getSubCategoryById } from "../../../../api/Admin/Catagories/subCategoriesApi";
import { X, Check, Upload, Info } from "lucide-react";

interface Props {
  id: string | null;
  onClose: () => void;
  onSaved?: () => void;
}

const SubCategoryForm: React.FC<Props> = ({ id, onClose, onSaved }) => {
  const [name, setName] = useState("");
  const [parentCategoryId, setParentCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [fullInsurancePercentage, setFullInsurancePercentage] = useState<number | null>(null);
  const [thirdPartyPercentage, setThirdPartyPercentage] = useState<number | null>(null);
  const [halfLifePrice, setHalfLifePrice] = useState<number | null>(null);
  const [fullLifePrice, setFullLifePrice] = useState<number | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getCategories().then(setCategories);

    if (id) {
      getSubCategoryById(id).then((data) => {
        setName(data.name);
        setDescription(data.description || "");
        setFullInsurancePercentage(data.fullInsurancePercentage);
        setThirdPartyPercentage(data.thirdPartyPercentage);
        setHalfLifePrice(data.halfLifePrice);
        setFullLifePrice(data.fullLifePrice);
        setIsActive(data.isActive);
        setParentCategoryId(data.parentId || "");

        if (data.imageUrl) {
          setImagePreview(data.imageUrl);
        }
      }).catch(err => {
        console.error(err);
        alert("Failed to load subcategory data");
      });
    }
  }, [id]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }

      // Check file type
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
      if (!validTypes.includes(file.type)) {
        alert("Only image files (JPEG, JPG, PNG, GIF) are allowed");
        return;
      }

      setImageFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Helper function to handle percentage input changes
  const handlePercentageChange = (value: string, setter: React.Dispatch<React.SetStateAction<number | null>>) => {
    if (value === "") {
      setter(null);
    } else {
      const numValue = parseFloat(value);
      setter(isNaN(numValue) ? null : numValue);
    }
  };

  // Determine category type
  const getCategoryType = () => {
    if (!parentCategoryId) return "none";

    const parent = categories.find(c => c.id === parentCategoryId);
    if (!parent) return "none";

    const name = parent.name.toLowerCase();
    const motorKeywords = ["motor", "car", "m", "mo"];
    const lifeKeywords = ["life", "li", "l"];

    if (motorKeywords.some(k => name.includes(k) || name === k)) return "motor";
    if (lifeKeywords.some(k => name.includes(k) || name === k)) return "life";

    return "other"; // Default behavior as requested
  };

  const categoryType = getCategoryType();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Name is required");
      return;
    }

    if (!parentCategoryId) {
      alert("Please select a parent category");
      return;
    }

    // Validate percentages if provided for Motor
    if (categoryType === "motor" || categoryType === "other") {
      if (fullInsurancePercentage !== null && (fullInsurancePercentage < 0 || fullInsurancePercentage > 100)) {
        alert("Full Insurance Percentage must be between 0 and 100");
        return;
      }

      if (thirdPartyPercentage !== null && (thirdPartyPercentage < 0 || thirdPartyPercentage > 100)) {
        alert("Third Party Percentage must be between 0 and 100");
        return;
      }
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append("Name", name.trim());
      form.append("Description", description.trim());

      // Handle Motor Fields
      if ((categoryType === "motor" || categoryType === "other") && fullInsurancePercentage !== null) {
        form.append("FullInsurancePercentage", fullInsurancePercentage.toString());
      } else {
        form.append("FullInsurancePercentage", "0");
      }

      if ((categoryType === "motor" || categoryType === "other") && thirdPartyPercentage !== null) {
        form.append("ThirdPartyPercentage", thirdPartyPercentage.toString());
      } else {
        form.append("ThirdPartyPercentage", "0");
      }

      // Handle Life Fields
      if ((categoryType === "life" || categoryType === "other") && halfLifePrice !== null) {
        form.append("HalfLifePrice", halfLifePrice.toString());
      } else {
        form.append("HalfLifePrice", "0");
      }

      if ((categoryType === "life" || categoryType === "other") && fullLifePrice !== null) {
        form.append("FullLifePrice", fullLifePrice.toString());
      } else {
        form.append("FullLifePrice", "0");
      }

      form.append("IsActive", String(isActive));
      form.append("CreatedAt", new Date().toISOString());

      // Append image file if exists
      if (imageFile) {
        form.append("ImageFile", imageFile);
      }

      if (id) {
        await updateSubCategory(id, form);
        alert("Subcategory updated successfully!");
      } else {
        await addSubCategory(form, parentCategoryId);
        alert("Subcategory created successfully!");
      }

      onSaved?.();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Save failed. Please check the console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl border border-amber-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-amber-900">
          {id ? "Edit Subcategory" : "New Subcategory"}
        </h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-amber-100 rounded"
          disabled={loading}
        >
          <X className="w-5 h-5 text-amber-700" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-amber-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full border border-amber-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                placeholder="Enter subcategory name"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-amber-700 mb-1">
                Parent Category <span className="text-red-500">*</span>
              </label>
              <select
                value={parentCategoryId}
                onChange={(e) => setParentCategoryId(e.target.value)}
                required
                className="w-full border border-amber-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all bg-white"
                disabled={loading || !!id} // Disable when editing
              >
                <option value="">Select parent category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {id && (
                <p className="text-xs text-amber-500 mt-1">
                  Parent category cannot be changed when editing
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-amber-700 mb-1">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full border border-amber-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                placeholder="Enter subcategory description"
                disabled={loading}
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Dynamic Fields based on Category Type */}
            {(categoryType === "motor" || categoryType === "other") && (
              <div className="space-y-4 bg-amber-50/50 p-4 rounded-xl border border-amber-100">
                <div className="flex items-center gap-2 text-amber-600 text-sm">
                  <Info className="w-4 h-4" />
                  <span>Motor Insurance Percentages</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-amber-700 mb-1">
                      Full Insurance %
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={fullInsurancePercentage === null ? "" : fullInsurancePercentage}
                      onChange={(e) => handlePercentageChange(e.target.value, setFullInsurancePercentage)}
                      className="w-full border border-amber-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
                      placeholder="0"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-amber-700 mb-1">
                      Third Party %
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={thirdPartyPercentage === null ? "" : thirdPartyPercentage}
                      onChange={(e) => handlePercentageChange(e.target.value, setThirdPartyPercentage)}
                      className="w-full border border-amber-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
                      placeholder="0"
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>
            )}

            {(categoryType === "life" || categoryType === "other") && (
              <div className="space-y-4 bg-red-50/50 p-4 rounded-xl border border-red-100">
                <div className="flex items-center gap-2 text-red-600 text-sm">
                  <Info className="w-4 h-4" />
                  <span>Life Insurance Prices</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Half Life Price
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={halfLifePrice === null ? "" : halfLifePrice}
                      onChange={(e) => handlePercentageChange(e.target.value, setHalfLifePrice)}
                      className="w-full border border-red-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                      placeholder="0"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Full Life Price
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={fullLifePrice === null ? "" : fullLifePrice}
                      onChange={(e) => handlePercentageChange(e.target.value, setFullLifePrice)}
                      className="w-full border border-red-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                      placeholder="0"
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-amber-700 mb-1">
                Subcategory Image (Optional)
              </label>

              <div className="mb-4">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-xl border border-amber-200"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                      disabled={loading}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-amber-200 rounded-xl p-6 text-center hover:border-amber-400 transition-colors">
                    <Upload className="w-10 h-10 text-amber-300 mx-auto mb-2" />
                    <p className="text-amber-600 mb-1">Upload subcategory image</p>
                    <p className="text-amber-400 text-xs">Optional - JPEG, JPG, PNG, GIF (max 5MB)</p>
                  </div>
                )}
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
                id="subCategoryImageUpload"
                disabled={loading}
              />

              <label
                htmlFor="subCategoryImageUpload"
                className={`block w-full text-center py-2 px-4 rounded-xl cursor-pointer transition-all ${loading
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                  }`}
              >
                {imagePreview ? "Change Image" : "Select Image"}
              </label>
            </div>

            {/* Status Toggle */}
            <div className="flex items-center justify-between p-4 bg-amber-50 rounded-xl">
              <div>
                <p className="text-sm font-medium text-amber-800">Status</p>
                <p className="text-xs text-amber-600">
                  {isActive ? "Subcategory will be visible" : "Subcategory will be hidden"}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="sr-only"
                  disabled={loading}
                />
                <div
                  className={`w-12 h-6 rounded-full transition-colors ${isActive ? "bg-green-500" : "bg-gray-300"
                    }`}
                >
                  <div
                    className={`bg-white w-5 h-5 rounded-full transform transition-transform ${isActive ? "translate-x-7" : "translate-x-0.5"
                      } mt-0.5`}
                  />
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t border-amber-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-xl border border-amber-300 text-amber-700 hover:bg-amber-50 transition-all duration-200 font-medium disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 font-medium hover:from-amber-700 hover:to-amber-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Saving...
              </>
            ) : id ? (
              <>
                <Check className="w-4 h-4" />
                Update Subcategory
              </>
            ) : (
              "Create Subcategory"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubCategoryForm;