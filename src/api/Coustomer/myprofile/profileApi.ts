import api from "../../axios";

export const getMyProfile = async () => {
  const response = await api.get("/Client/me");
  return response.data;
};
export const updateClientProfile = async (data: FormData) => {
  const response = await api.put("/Client/profile", data);
  return response.data;
};

export default getMyProfile;
