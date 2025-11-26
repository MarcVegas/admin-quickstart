export function generateSlug(title: string): string {
    // Convert to lowercase and replace spaces with hyphens
    let slug = title.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
        .trim() // Remove leading/trailing spaces

    // Get current date in YYYY-MM-DD format
    const date = new Date().toISOString().split('T')[0]
    
    // Append date to slug
    return `${slug}-${date}`
} 