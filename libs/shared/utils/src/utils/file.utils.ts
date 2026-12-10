/**
 * File utility functions
 */

import { UPLOAD } from '@hms/constants';

/**
 * Get file extension from a filename
 */
export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

/**
 * Get file name without extension
 */
export function getFileNameWithoutExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? parts.slice(0, -1).join('.') : filename;
}

/**
 * Generate a unique file name
 */
export function generateUniqueFileName(originalName: string, prefix = ''): string {
  const ext = getFileExtension(originalName);
  const baseName = getFileNameWithoutExtension(originalName);
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  const sanitizedBase = baseName.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 50);
  return prefix ? `${prefix}-${sanitizedBase}-${uniqueSuffix}${ext ? `.${ext}` : ''}` : `${sanitizedBase}-${uniqueSuffix}${ext ? `.${ext}` : ''}`;
}

/**
 * Check if a file is an image
 */
export function isImageFile(mimeType: string): boolean {
  return UPLOAD.ALLOWED_IMAGE_TYPES.includes(mimeType);
}

/**
 * Check if a file is a document
 */
export function isDocumentFile(mimeType: string): boolean {
  return UPLOAD.ALLOWED_DOC_TYPES.includes(mimeType);
}

/**
 * Convert bytes to human-readable size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * Check if file size is within limit
 */
export function isFileSizeValid(sizeInBytes: number, maxSizeInMB = UPLOAD.MAX_SIZE_MB): boolean {
  const maxBytes = maxSizeInMB * 1024 * 1024;
  return sizeInBytes <= maxBytes;
}
