export function getInitials(input: string): string {
    // Split the string into words
    const words = input.trim().split(' ');

    // Check the number of words
    if (words.length === 1) {
        return input; // Return the whole string if there's only one word
    }

    // Map each word to its first character and join them
    const initials = words.map(word => word.charAt(0).toUpperCase()).join('');

    return initials; // Return the initials
}