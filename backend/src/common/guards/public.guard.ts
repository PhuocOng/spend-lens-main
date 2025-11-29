import { SetMetadata } from '@nestjs/common';

/**
 * Decorator to mark endpoints as public (skip authentication).
 * Use this for endpoints like login, register, public APIs that don't require authentication.
 *
 * @example
 * ```typescript
 * @Mutation(() => LoginResponse)
 * @Public()
 * async login(@Args('input') input: LoginInput) {
 *   return this.authService.login(input);
 * }
 * ```
 */
export const Public = () => SetMetadata('isPublic', true);
