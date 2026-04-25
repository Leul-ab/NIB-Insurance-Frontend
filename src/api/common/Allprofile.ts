// import axios from "axios";
// import type { ActorProfile } from "../../type/BaseProfile";

// const API = "http://localhost:5150/api";

// export type ActorRole = "Manager" | "Finance" | "Operator";

// export const getActorProfile = async (
//   role: ActorRole
// ): Promise<ActorProfile> => {
//   const res = await axios.get(`${API}/${role}/me`, {
//     headers: {
//       Authorization: `Bearer ${localStorage.getItem("token")}`,
//     },
//   });
//   return res.data;
// };

import api from "../../api/axios";
import type { ActorProfile } from "../../type/BaseProfile";

export type ActorRole = "Manager" | "Operator" | "Finance" | "Client";

export const getActorProfile = async (
  role: ActorRole
): Promise<ActorProfile> => {
  console.log('🔍 getActorProfile called with role:', role);
  console.log('🔍 Request URL will be:', `/${role}/me`);
  console.log('🔍 Full URL:', api.defaults.baseURL + `/${role}/me`);

  const res = await api.get(`/${role}/me`);
  return res.data;
};