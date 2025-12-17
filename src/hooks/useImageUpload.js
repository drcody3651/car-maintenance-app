import { useState } from 'react';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../firebase';

export function useImageUpload() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const uploadImage = async (file, path) => {
    setUploading(true);
    setError(null);
    try {
      const timestamp = Date.now();
      const fileName = `${timestamp}_${file.name}`;
      const storageRef = ref(storage, `${path}/${fileName}`);

      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      setUploading(false);
      return { url: downloadURL, path: `${path}/${fileName}` };
    } catch (err) {
      setError(err);
      setUploading(false);
      throw err;
    }
  };

  const uploadMultipleImages = async (files, path) => {
    setUploading(true);
    setError(null);
    try {
      const uploadPromises = Array.from(files).map(file => uploadImage(file, path));
      const results = await Promise.all(uploadPromises);
      setUploading(false);
      return results;
    } catch (err) {
      setError(err);
      setUploading(false);
      throw err;
    }
  };

  const deleteImage = async (imagePath) => {
    try {
      const storageRef = ref(storage, imagePath);
      await deleteObject(storageRef);
    } catch (err) {
      console.error('Failed to delete image:', err);
    }
  };

  return { uploadImage, uploadMultipleImages, deleteImage, uploading, error };
}
