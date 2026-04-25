import axios from "axios";

const API = "http://localhost:5150/api";

export const updateManagerProfile = async (
  id: string,
  data: FormData
): Promise<void> => {
  await axios.put(
    `${API}/Admin/managers/${id}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};
