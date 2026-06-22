import { useState } from "react";
import { trpc } from "@/lib/trpc";

interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  const avatarMutation = trpc.s3Upload.uploadAvatar.useMutation();
  const bannerMutation = trpc.s3Upload.uploadBanner.useMutation();
  const galleryMutation = trpc.s3Upload.uploadGalleryImage.useMutation();
  const shortMutation = trpc.s3Upload.uploadShort.useMutation();
  const videoMutation = trpc.s3Upload.uploadLongFormVideo.useMutation();
  const gifMutation = trpc.s3Upload.uploadGif.useMutation();

  /**
   * Convert file to base64
   */
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(",")[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  /**
   * Upload avatar
   */
  const uploadAvatar = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const base64 = await fileToBase64(file);
      const result = await avatarMutation.mutateAsync({
        fileData: base64,
        fileName: file.name,
        mimeType: file.type,
      });
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Upload failed";
      setError(errorMessage);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  /**
   * Upload banner
   */
  const uploadBanner = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const base64 = await fileToBase64(file);
      const result = await bannerMutation.mutateAsync({
        fileData: base64,
        fileName: file.name,
        mimeType: file.type,
      });
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Upload failed";
      setError(errorMessage);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  /**
   * Upload gallery image
   */
  const uploadGalleryImage = async (
    file: File,
    title?: string,
    description?: string
  ) => {
    setUploading(true);
    setError(null);
    try {
      const base64 = await fileToBase64(file);
      const result = await galleryMutation.mutateAsync({
        fileData: base64,
        fileName: file.name,
        mimeType: file.type,
        title,
        description,
      });
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Upload failed";
      setError(errorMessage);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  /**
   * Upload short video
   */
  const uploadShort = async (
    file: File,
    title: string,
    duration: number,
    description?: string
  ) => {
    setUploading(true);
    setError(null);
    try {
      const base64 = await fileToBase64(file);
      const result = await shortMutation.mutateAsync({
        fileData: base64,
        fileName: file.name,
        mimeType: file.type,
        title,
        description,
        duration,
      });
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Upload failed";
      setError(errorMessage);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  /**
   * Upload long-form video
   */
  const uploadLongFormVideo = async (
    file: File,
    title: string,
    duration: number,
    description?: string,
    categoryId?: number
  ) => {
    setUploading(true);
    setError(null);
    try {
      const base64 = await fileToBase64(file);
      const result = await videoMutation.mutateAsync({
        fileData: base64,
        fileName: file.name,
        mimeType: file.type,
        title,
        description,
        duration,
        categoryId,
      });
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Upload failed";
      setError(errorMessage);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  /**
   * Upload GIF
   */
  const uploadGif = async (file: File, title?: string) => {
    setUploading(true);
    setError(null);
    try {
      const base64 = await fileToBase64(file);
      const result = await gifMutation.mutateAsync({
        fileData: base64,
        fileName: file.name,
        mimeType: file.type,
        title,
      });
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Upload failed";
      setError(errorMessage);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  return {
    uploading,
    progress,
    error,
    uploadAvatar,
    uploadBanner,
    uploadGalleryImage,
    uploadShort,
    uploadLongFormVideo,
    uploadGif,
  };
}
