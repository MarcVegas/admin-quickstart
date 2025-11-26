/**
 * Utility functions for grade level display and handling
 */

export interface GradeLevelLike {
  level: number | null
  prefix?: string | null
}

/**
 * Formats a grade level for display
 * @param gradeLevel - The grade level object with level and optional prefix
 * @param departmentInitials - Optional department initials to append
 * @returns Formatted string (e.g., "Grade 7", "Playgroup", "Kinder 1")
 */
export function formatGradeLevel(gradeLevel: GradeLevelLike, departmentInitials?: string): string {
  let formatted = ''

  if (gradeLevel.level === null || gradeLevel.level === undefined) {
    // Non-numeric grade level - show prefix only
    formatted = gradeLevel.prefix || 'Unknown'
  } else {
    // Numeric grade level - show prefix + level (or "Grade" + level)
    formatted = `${gradeLevel.prefix || 'Grade'} ${gradeLevel.level}`
  }

  if (departmentInitials) {
    formatted += ` (${departmentInitials})`
  }

  return formatted
}

/**
 * Checks if a grade level is non-numeric (Playgroup, Nursery, etc.)
 * @param gradeLevel - The grade level object
 * @returns true if non-numeric, false otherwise
 */
export function isNonNumericGradeLevel(gradeLevel: GradeLevelLike): boolean {
  return gradeLevel.level === null || gradeLevel.level === undefined
}

/**
 * Gets the initials of a string (e.g., "Junior High School" -> "JHS")
 * @param text - The text to get initials from
 * @returns Initials in uppercase
 */
export function getInitials(text: string): string {
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .join('')
}
