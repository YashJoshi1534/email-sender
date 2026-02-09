import axios from "axios";

export const sendEmailCampaign = async (formData: FormData) => {
  const response = await axios.post(
    "http://localhost:5000/api/mail/send",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" }
    }
  );

  return response.data;
};
