import { ConfigService } from '@nestjs/config';

export function jwtSecret(config: ConfigService): string {
  const secret = config.get<string>('JWT_SECRET') ?? '';
  if (secret.length < 32) {
    throw new Error(
      'JWT_SECRET is missing or shorter than 32 characters. See .env.example.',
    );
  }
  return secret;
}

export const AUTH_COOKIE = 'tutorbd_token';
