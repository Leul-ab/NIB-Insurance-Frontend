import axios from "axios";

const API_URL = "http://localhost:5150/api/Admin";

export interface SubCategoryDto {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  basePrice: number;
  isActive: boolean;
}

export const getSubcategoriesByCategory = async (categoryId: string): Promise<SubCategoryDto[]> => {
  try {
    const response = await axios.get(`${API_URL}/${categoryId}/get-subcategory`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch subcategories for category ${categoryId}:`, error);
    throw error;
  }
};




// import axios from "axios";

// const API_URL = "http://localhost:5150/api/Admin";

// export const getSubcategoriesByCategory = async (parentId: string) => {
//   try {
//     const response = await axios.get(`${API_URL}/${parentId}/get-subcategory`);
//     return response.data;
//   } catch (error) {
//     console.error("Failed to load subcategories:", error);
//     throw error;
//   }
// };

// export const addSubcategory = async (parentId: string, data: any) => {
//   try {
//     const formData = new FormData();

//     formData.append("Name", data.name);
//     formData.append("Description", data.description);
//     // Backend typo: "PricePerYear" — send but you will change later
//     formData.append("PricePerYear", data.basePrice);
//     formData.append("IsActive", String(data.isActive));
//     formData.append("CreatedAt", new Date().toISOString());

//     if (data.imageFile) {
//       formData.append("ImageFile", data.imageFile);
//     }

//     const response = await axios.post(
//       `${API_URL}/${parentId}/add-subcategory`,
//       formData,
//       { headers: { "Content-Type": "multipart/form-data" } }
//     );

//     return response.data;
//   } catch (error) {
//     console.error("Failed to add subcategory:", error);
//     throw error;
//   }
// };
