/**
 * Checks if the provided error is a unique constraint violation.
 *
 * This function examines the error object's `code` property and returns `true`
 * if it matches the codes for a unique constraint violation, such as PostgreSQL's
 * '23505' or MySQL's 'ER_DUP_ENTRY'.
 *
 * @param {any} error - The error object to check. It should have a `code` property.
 * @returns {boolean} Returns `true` if the error is due to a unique constraint violation, otherwise `false`.
 */
export const isUniqueConstraintViolation = (error: any): boolean => {
  return error.code === '23505' || error.code === 'ER_DUP_ENTRY';
};
