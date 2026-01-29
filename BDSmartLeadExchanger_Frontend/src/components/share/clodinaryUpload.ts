export const uploadImageToCloudinary = async (file: File): Promise<string> => {
  // const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!;
  // const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "BDSmartLeadX");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${`dvgg7d5hi`}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!res.ok) {
    throw new Error("Failed to upload image to Cloudinary");
  }

  const data = await res.json();
  return data.secure_url as string; // 👈 return image URL
};
