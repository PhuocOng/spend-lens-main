/**
 * CORS module configuration using NestJS ConfigService.
 *
 * This configuration provides flexible CORS setup based on environment variables,
 * with different behaviors for development and production environments.
 *
 * Features:
 * - Environment-based allowed origins from CORS_ORIGINS config
 * - Development mode auto-allows localhost origins
 * - Configurable credentials support via CORS_CREDENTIALS
 * - Comprehensive logging for unauthorized access attempts
 * - Preflight request caching for performance
 * - Standard security headers support
 *
 * Environment Variables:
 * - CORS_ORIGINS: Comma-separated list of allowed origins
 * - CORS_CREDENTIALS: Enable/disable credentials (default: true)
 * - NODE_ENV: Environment mode (development/staging/production)
 *
 * @type {CorsModuleAsyncOptions}
 */
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { ConfigModule, ConfigService } from '@nestjs/config';

export interface CorsModuleAsyncOptions {
  imports: any[];
  inject: any[];
  useFactory: (configService: ConfigService) => CorsOptions;
}

export const corsConfig: CorsModuleAsyncOptions = {
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (configService: ConfigService): CorsOptions => {
    // Helper function to get allowed origins from config
    const getAllowedOrigins = (): string[] => {
      const origins = configService.get<string>('CORS_ORIGINS', '');

      if (!origins) {
        // Fallback for development if no env variable is set
        if (configService.get<string>('NODE_ENV') === 'development') {
          return ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:8080'];
        }
        return [];
      }

      // Parse from environment variable (comma-separated)
      return origins
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);
    };

    // Helper function to check if running in development
    const isDevelopment = (): boolean => {
      return configService.get<string>('NODE_ENV') === 'development';
    };

    // Helper function to log CORS info in development
    const logCorsInfo = (): void => {
      if (isDevelopment()) {
        console.log('🔒 CORS Configuration:', {
          allowedOrigins: getAllowedOrigins(),
          environment: configService.get<string>('NODE_ENV'),
          credentialsEnabled: configService.get<boolean>('CORS_CREDENTIALS', true),
          developmentMode: isDevelopment()
        });
      }
    };

    const allowedOrigins = getAllowedOrigins();

    // Log configuration on startup
    logCorsInfo();

    return {
      origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
        // Allow requests with no origin (mobile apps, Postman, server-to-server, etc.)
        if (!origin) {
          return callback(null, true);
        }

        // In development, allow all localhost origins for convenience
        if (isDevelopment() && origin.startsWith('http://localhost')) {
          return callback(null, true);
        }

        // Check if origin is in the allowed list
        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        // Log unauthorized access attempts (only in non-development environments)
        if (!isDevelopment()) {
          console.warn(`🚫 CORS: Blocked request from unauthorized origin: ${origin}`);
          console.warn(`📋 CORS: Allowed origins: ${allowedOrigins.join(', ')}`);
        }

        const errorMessage = `CORS: Origin ${origin} not allowed by CORS policy`;
        callback(new Error(errorMessage), false);
      },

      // HTTP methods allowed for CORS requests
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],

      // Headers allowed in CORS requests
      allowedHeaders: [
        'Content-Type',
        'Accept',
        'Authorization',
        'Accept-Time-Zone',
        'Accept-Language',
        'X-Requested-With',
        'X-HTTP-Method-Override',
        'Cache-Control',
        'Pragma'
      ],

      // Headers exposed to the client
      exposedHeaders: ['X-Total-Count', 'X-Page-Count', 'X-Per-Page', 'X-Current-Page'],

      // Enable credentials (cookies, authorization headers, TLS client certificates)
      credentials: configService.get<boolean>('CORS_CREDENTIALS', true),

      // Status code for successful OPTIONS requests
      optionsSuccessStatus: 200,

      // Preflight cache duration (24 hours)
      maxAge: configService.get<number>('CORS_MAX_AGE', 86400),

      // Enable preflight for all routes
      preflightContinue: false
    };
  }
};
