import axios from "axios"; 
import { useAuthStore } from "@/store/auth-store";

export const bulkDeleteContacts = async (ids: number[]) => {
  // Client-side a cookie read korar jonno js-cookie use korchi
  const token = useAuthStore.getState().accessToken;

  const response = await axios.post(
    `${process.env.NEXT_PUBLIC_API_URL}/v1/contacts/bulk-destroy`,
    { ids },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  return response.data;
};