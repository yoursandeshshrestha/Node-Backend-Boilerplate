import { v2 as cloudinary } from 'cloudinary';
import config from './environment';
import { logger } from '@/utils/logger';

export interface CloudinaryConfig {
  cloud_name: string;
  api_key: string;
  api_secret: string;
}

export interface UploadOptions {
  folder?: string;
  public_id?: string;
  resource_type?: 'image' | 'video' | 'raw' | 'auto';
  transformation?: Record<string, unknown>;
  overwrite?: boolean;
  invalidate?: boolean;
  use_filename?: boolean;
  unique_filename?: boolean;
}

export interface UploadResult {
  public_id: string;
  version: number;
  signature: string;
  width: number;
  height: number;
  format: string;
  resource_type: string;
  created_at: string;
  bytes: number;
  type: string;
  url: string;
  secure_url: string;
}

class CloudinaryService {
  constructor() {
    this.initialize();
  }

  private initialize(): void {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
      config;

    try {
      cloudinary.config({
        cloud_name: CLOUDINARY_CLOUD_NAME,
        api_key: CLOUDINARY_API_KEY,
        api_secret: CLOUDINARY_API_SECRET,
        secure: true,
      });

      logger.info('Cloudinary configured successfully');
    } catch (error) {
      logger.error('Failed to configure Cloudinary', error);
      throw new Error('Failed to configure Cloudinary');
    }
  }

  /**
   * Upload a file to Cloudinary
   * @param filePath - Path to the file or base64 encoded data URI
   * @param options - Upload options
   * @returns Upload result
   */
  public async upload(
    filePath: string,
    options?: UploadOptions
  ): Promise<UploadResult> {
    try {
      const uploadOptions = {
        resource_type: options?.resource_type || 'auto',
        ...options,
      };

      const result = await cloudinary.uploader.upload(filePath, uploadOptions);
      logger.info(`File uploaded to Cloudinary: ${result.public_id}`);
      return result as UploadResult;
    } catch (error) {
      logger.error('Failed to upload file to Cloudinary', error);
      throw error;
    }
  }

  /**
   * Delete a file from Cloudinary
   * @param publicId - Public ID of the file to delete
   * @param resourceType - Type of resource (image, video, raw)
   * @returns Deletion result
   */
  public async delete(
    publicId: string,
    resourceType: 'image' | 'video' | 'raw' = 'image'
  ): Promise<{ result: string }> {
    try {
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
      });
      logger.info(`File deleted from Cloudinary: ${publicId}`);
      return result;
    } catch (error) {
      logger.error('Failed to delete file from Cloudinary', error);
      throw error;
    }
  }

  /**
   * Get optimized image URL with transformations
   * @param publicId - Public ID of the image
   * @param transformations - Transformation options
   * @returns Optimized image URL
   */
  public getOptimizedUrl(
    publicId: string,
    transformations?: Record<string, unknown>
  ): string {
    return cloudinary.url(publicId, {
      fetch_format: 'auto',
      quality: 'auto',
      ...transformations,
    });
  }

  /**
   * Get the underlying Cloudinary instance for advanced operations
   */
  public getInstance() {
    return cloudinary;
  }
}

// Export singleton instance
const cloudinaryService = new CloudinaryService();

export default cloudinaryService;
export { cloudinary };
