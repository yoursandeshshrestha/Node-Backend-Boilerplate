import cloudinaryService from '@/config/cloudinary';
import { logger } from './logger';
import fs from 'fs';

/**
 * Upload a file from local filesystem to Cloudinary
 * @param filePath - Local file path
 * @param folder - Optional folder name in Cloudinary
 * @returns Cloudinary upload result with secure URL
 */
export const uploadFileToCloudinary = async (
  filePath: string,
  folder?: string
) => {
  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    const result = await cloudinaryService.upload(filePath, {
      ...(folder && { folder }),
      resource_type: 'auto',
      use_filename: true,
      unique_filename: true,
    });

    return {
      publicId: result.public_id,
      url: result.secure_url,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    };
  } catch (error) {
    logger.error('Error uploading file to Cloudinary', error);
    throw error;
  }
};

/**
 * Upload an image with specific transformations
 * @param filePath - Local file path
 * @param options - Upload options with transformations
 * @returns Cloudinary upload result
 */
export const uploadImageWithTransformation = async (
  filePath: string,
  options?: {
    folder?: string;
    width?: number;
    height?: number;
    crop?: 'fill' | 'fit' | 'scale' | 'limit';
    quality?: number | 'auto';
  }
) => {
  try {
    const transformation: Record<string, unknown> = {};

    if (options?.width) transformation['width'] = options.width;
    if (options?.height) transformation['height'] = options.height;
    if (options?.crop) transformation['crop'] = options.crop;
    if (options?.quality) transformation['quality'] = options.quality;

    const result = await cloudinaryService.upload(filePath, {
      ...(options?.folder && { folder: options.folder }),
      resource_type: 'image',
      transformation,
      use_filename: true,
      unique_filename: true,
    });

    return {
      publicId: result.public_id,
      url: result.secure_url,
      width: result.width,
      height: result.height,
      format: result.format,
    };
  } catch (error) {
    logger.error('Error uploading image with transformation', error);
    throw error;
  }
};

/**
 * Delete a file from Cloudinary
 * @param publicId - Public ID of the file to delete
 * @param resourceType - Type of resource (image, video, raw)
 * @returns Deletion result
 */
export const deleteFileFromCloudinary = async (
  publicId: string,
  resourceType: 'image' | 'video' | 'raw' = 'image'
) => {
  try {
    const result = await cloudinaryService.delete(publicId, resourceType);
    return result;
  } catch (error) {
    logger.error('Error deleting file from Cloudinary', error);
    throw error;
  }
};

/**
 * Get an optimized image URL with transformations
 * @param publicId - Public ID of the image
 * @param transformations - Transformation options
 * @returns Optimized image URL
 */
export const getOptimizedImageUrl = (
  publicId: string,
  transformations?: {
    width?: number;
    height?: number;
    crop?: string;
    quality?: number | 'auto';
    format?: string;
  }
): string => {
  try {
    return cloudinaryService.getOptimizedUrl(publicId, transformations);
  } catch (error) {
    logger.error('Error getting optimized image URL', error);
    throw error;
  }
};

/**
 * Upload multiple files to Cloudinary
 * @param filePaths - Array of file paths
 * @param folder - Optional folder name
 * @returns Array of upload results
 */
export const uploadMultipleFiles = async (
  filePaths: string[],
  folder?: string
) => {
  try {
    const uploadPromises = filePaths.map(filePath =>
      uploadFileToCloudinary(filePath, folder)
    );

    return await Promise.all(uploadPromises);
  } catch (error) {
    logger.error('Error uploading multiple files', error);
    throw error;
  }
};
