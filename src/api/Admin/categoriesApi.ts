import axios from "axios";

const BASE_URL = "http://localhost:5150/api/Admin";

export interface CategoryDto {
  id: string;
  name: string;
  description: string;
  fullInsurancePercentage: number | null;
  thirdPartyPercentage: number | null;
  imageUrl: string | null;
  parentId: string | null;
  isActive: boolean;
  createdAt: string;
}

// ---------------------------------------------------------
// 🌿 Shared Error Handler
// ---------------------------------------------------------
const handleApiError = (error: any, message: string) => {
  console.error("--------- API ERROR START ---------");
  console.error(message);

  if (error.response) {
    console.error("📡 Server responded with an error:");
    console.error("Status:", error.response.status);
    console.error("URL:", error.config?.url);
    console.error("Method:", error.config?.method);
    console.error("Response data:", error.response.data);
  } else if (error.request) {
    console.error("🌐 No response received from backend.");
    console.error(error.request);
  } else {
    console.error("🔥 Error before request was sent:", error.message);
  }

  console.error("--------- API ERROR END -----------");

  throw error;
};

// ---------------------------------------------------------
// 🌿 GET ALL MAIN CATEGORIES
// GET /api/Admin/get-maincategory
// ---------------------------------------------------------
export const getCategories = async (): Promise<CategoryDto[]> => {
  try {
    const res = await axios.get(`${BASE_URL}/get-maincategory`);
    return res.data;
  } catch (error) {
    handleApiError(error, "Failed to fetch categories");
  }
};

// ---------------------------------------------------------
// 🌿 GET CATEGORY BY ID
// GET /api/Admin/{id}/get-categorybyid
// ---------------------------------------------------------
export const getCategoryById = async (id: string): Promise<CategoryDto> => {
  try {
    const res = await axios.get(`${BASE_URL}/${id}/get-categorybyid`);
    return res.data;
  } catch (error) {
    handleApiError(error, `Failed to fetch category with ID: ${id}`);
  }
};

// ---------------------------------------------------------
// 🌿 ADD MAIN CATEGORY
// POST /api/Admin/add-maincategory  (multipart/form-data)
// ---------------------------------------------------------
export const addCategory = async (form: FormData) => {
  try {
    const res = await axios.post(`${BASE_URL}/add-maincategory`, form, {
      headers: { 
        "Content-Type": "multipart/form-data",
        "Accept": "*/*"
      },
    });
    return res.data;
  } catch (error) {
    handleApiError(error, "Failed to create category");
  }
};

// ---------------------------------------------------------
// 🌿 UPDATE CATEGORY
// PUT /api/Admin/update-maincategory/{id}
// ---------------------------------------------------------
export const updateCategory = async (id: string, form: FormData) => {
  try {
    const res = await axios.put(`${BASE_URL}/update-maincategory/${id}`, form, {
      headers: { 
        "Content-Type": "multipart/form-data",
        "Accept": "*/*"
      },
    });
    return res.data;
  } catch (error) {
    handleApiError(error, `Failed to update category with ID: ${id}`);
  }
};

// ---------------------------------------------------------
// 🌿 DELETE CATEGORY
// DELETE /api/Admin/delete-maincategory/{id}
// ---------------------------------------------------------
export const deleteCategory = async (id: string, forceDelete = false) => {
  try {
    const res = await axios.delete(`${BASE_URL}/delete-maincategory/${id}`, {
      params: { forceDelete },
      headers: { "Accept": "*/*" }
    });
    return res.data;
  } catch (error) {
    handleApiError(error, `Failed to delete category with ID: ${id}`);
  }
};