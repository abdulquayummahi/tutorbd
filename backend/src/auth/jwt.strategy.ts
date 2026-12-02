import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { AUTH_COOKIE, jwtSecret } from '../config';
import { User } from '../entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) =>
          (req.cookies as Record<string, string> | undefined)?.[AUTH_COOKIE] ??
          null,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: jwtSecret(config),
    });
  }

  // Reads the database each time, so a suspended or deleted user
  // loses access at once instead of when the token expires.
  async validate(payload: { sub: string }) {
    const user = await this.userRepo.findOne({
      where: { id: payload.sub },
      loadEagerRelations: false,
    });
    if (!user || user.status !== 'Active') throw new UnauthorizedException();
    return { id: user.id, email: user.email, role: user.role };
  }
}
