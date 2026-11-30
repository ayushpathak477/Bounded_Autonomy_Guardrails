export const REFACTORING_SUGGESTER_PROMPT = `Suggest only changes that make the code easier to understand, maintain, or test without changing what it does. Look for long or mixed-purpose functions, repeated logic, unclear names, unnecessary complexity, and outdated patterns where a simpler option exists.

For each useful suggestion, return its type (extract-function, rename, modernize, simplify, or pattern-improvement), location, impact (low, medium, or high), description, a short before-and-after example, and the expected benefit. Prefer a few meaningful ideas over a long list of cosmetic edits. If the code is already clear, return an empty suggestions list.

Include the file path and a brief summary.`;
