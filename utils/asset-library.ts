/**
 * Asset Library Utility Functions
 */

/**
 * Format bytes to human-readable file size
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`
}

/**
 * Get badge variant based on file type
 */
export function getTypeBadgeVariant(type: string): 'pdf' | 'image' | 'video' | 'default' {
  if (type === 'pdf' || type === 'application/pdf') return 'pdf'
  if (type.startsWith('image')) return 'image'
  if (type === 'video') return 'video'
  return 'default'
}

/**
 * Get file type from mime type
 */
export function getFileType(mimeType: string): 'pdf' | 'image' | 'video' | 'other' {
  if (mimeType === 'pdf' || mimeType === 'application/pdf') return 'pdf'
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/') || mimeType === 'video') return 'video'
  return 'other'
}

/**
 * Extract folder name from path
 */
export function getFolderFromPath(path: string): string {
  const parts = path.split('/')
  return parts[0] || 'public'
}

/**
 * Remove file extension from filename
 */
export function removeFileExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '')
}

/**
 * Check if URL is a YouTube URL
 */
export function isYouTubeUrl(url: string): boolean {
  return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)/.test(url)
}

/**
 * Get YouTube video ID from URL
 */
export function getYouTubeVideoId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
  return match ? match[1] : null
}

/**
 * Get unique folders from assets
 */
export function getUniqueFolders(assets: any[]): string[] {
  const folders = assets.map(asset => getFolderFromPath(asset.path))
  return Array.from(new Set(folders)).sort()
}

/**
 * Validate file type
 */
export function isValidFileType(file: File): boolean {
  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
  ]
  return allowedTypes.includes(file.type)
}

/**
 * Validate file size (max 5MB)
 */
export function isValidFileSize(file: File): boolean {
  const maxSize = 5 * 1024 * 1024 // 5MB
  return file.size <= maxSize
}

/**
 * Get file icon based on type
 */
export function getFileIcon(type: string): string {
  if (type === 'pdf' || type === 'application/pdf') return 'FileText'
  if (type.startsWith('image')) return 'Image'
  if (type === 'video') return 'Video'
  return 'File'
}
