import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { CookieOptions, Response } from 'express';
import type { RequestWithUser } from '../common/request-with-user';
import { AUTH_COOKIE } from '../config';
import { AuthService } from './auth.service';
import { LoginDto, RegisterStudentDto, RegisterTutorDto } from './dto/auth.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

// httpOnly: scripts on the page cannot read the login token.
const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
});

@Controller('api')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('tutor/register')
  registerTutor(@Body() dto: RegisterTutorDto) {
    return this.authService.registerTutor(dto);
  }

  @Post('student/register')
  registerStudent(@Body() dto: RegisterStudentDto) {
    return this.authService.registerStudent(dto);
  }

  @HttpCode(200)
  @Post('auth/login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, user } = await this.authService.login(dto);
    res.cookie(AUTH_COOKIE, token, {
      ...cookieOptions(),
      maxAge: 24 * 60 * 60 * 1000,
    });
    return { message: 'Login successful', user };
  }

  @HttpCode(200)
  @Post('auth/logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(AUTH_COOKIE, cookieOptions());
    return { message: 'Logged out' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('auth/me')
  me(@Req() req: RequestWithUser) {
    return req.user;
  }
}
