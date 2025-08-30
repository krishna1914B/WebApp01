// Cloudinary upload utility
export const uploadToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', 'YOUR_UNSIGNED_UPLOAD_PRESET'); // Replace with your actual preset
  formData.append('cloud_name', 'dduwnws1c');

  try {
    const response = await fetch('https://api.cloudinary.com/v1_1/dduwnws1c/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    const data = await response.json();
    return {
      url: data.secure_url,
      publicId: data.public_id,
      resourceType: data.resource_type,
    };
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    throw error;
  }
};

export const getOptimizedUrl = (publicId, options = {}) => {
  const baseUrl = 'https://res.cloudinary.com/dduwnws1c/image/upload/';
  const transformations = [];

  if (options.width) transformations.push(`w_${options.width}`);
  if (options.height) transformations.push(`h_${options.height}`);
  if (options.crop) transformations.push(`c_${options.crop}`);
  if (options.quality) transformations.push(`q_${options.quality}`);

  const transformString = transformations.length > 0 ? transformations.join(',') + '/' : '';
  return `${baseUrl}${transformString}${publicId}`;
};