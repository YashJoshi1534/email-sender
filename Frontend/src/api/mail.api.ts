import axios from "axios";

export const sendEmailCampaign = async (formData: FormData) => {
  const response = await axios.post(
    `${import.meta.env.VITE_API_BASE_URL}/api/mail/send`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" }
    }
  );

  return response.data;
};
