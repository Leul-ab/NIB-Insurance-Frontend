import React, { useEffect, useState, useRef } from "react";
import { addCategory, updateCategory, getCategoryById } from "../../../../api/Admin/categoriesApi";
import type { CategoryDto } from "../../../../api/Admin/categoriesApi";
import { X, Check, Upload } from "lucide-react";

interface Props {
  id: string | null;
  onClose: () => void;
  onSaved?: () => void;
}

const CategoryForm: React.FC<Props> = ({ id, onClose, onSaved }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!id) {
      // Reset form for new category
      setName("");
      setDescription("");
      setIsActive(true);
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    // Load existing category data
    (async () => {
      try {
        const cat: CategoryDto = await getCategoryById(id);
        setName(cat.name);
        setDescription(cat.description || "");
        setIsActive(cat.isActive);

        if (cat.imageUrl) {
          setImagePreview(cat.imageUrl);
        }
      } catch (err) {
        console.error(err);
        alert("Failed to load category data");
      }
    })();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Name is required");
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append("Name", name.trim());
      form.append("Description", description.trim());

      form.append("IsActive", String(isActive));
      form.append("CreatedAt", new Date().toISOString());

      // Append image file if exists
      if (imageFile) {
        form.append("ImageFile", imageFile);
      }

      if (id) {
        await updateCategory(id, form);
        alert("Category updated successfully!");
      } else {
        await addCategory(form);
        alert("Category created successfully!");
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
          {id ? "Edit Category" : "New Category"}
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
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-amber-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full border border-amber-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                placeholder="Enter category name"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-amber-700 mb-1">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="w-full border border-amber-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                placeholder="Enter category description"
                disabled={loading}
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-amber-700 mb-1">
                Category Image (Optional)
              </label>

              {/* Image Preview Area */}
              <div className="mb-3">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded-xl border border-amber-200"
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
                  <div className="border-2 border-dashed border-amber-200 rounded-xl p-6 text-center hover:border-amber-400 transition-colors h-40 flex flex-col justify-center items-center">
                    <Upload className="w-10 h-10 text-amber-300 mb-2" />
                    <p className="text-amber-600 text-sm mb-1">Upload category image</p>
                    <p className="text-amber-400 text-xs">JPEG, JPG, PNG, GIF (max 5MB)</p>
                  </div>
                )}
              </div>

              {/* Hidden file input */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
                id="categoryImageUpload"
                disabled={loading}
              />

              {/* Upload button */}
              <label
                htmlFor="categoryImageUpload"
                className={`block w-full text-center py-2 px-4 rounded-xl cursor-pointer transition-all text-sm font-medium ${loading
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
                  }`}
              >
                {imagePreview ? "Change Image" : "Select Image"}
              </label>
            </div>

            {/* Status Toggle */}
            <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-100">
              <div>
                <p className="text-sm font-medium text-amber-800">Status</p>
                <p className="text-xs text-amber-600">
                  {isActive ? "Category will be visible" : "Category will be hidden"}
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
                  className={`w-11 h-6 rounded-full transition-colors ${isActive ? "bg-green-500" : "bg-gray-300"
                    }`}
                >
                  <div
                    className={`bg-white w-5 h-5 rounded-full transform transition-transform ${isActive ? "translate-x-5" : "translate-x-0.5"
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
                Update Category
              </>
            ) : (
              "Create Category"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CategoryForm;