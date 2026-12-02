import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { LowerCase, Trim } from '../../common/transforms';

export class CreateStaffDto {
  @Trim() @IsString() @IsNotEmpty() fullName: string;
  @LowerCase() @IsEmail() email: string;
  @IsString() @MinLength(8) @MaxLength(72) password: string;
  @IsIn(['admin', 'moderator']) role: string;
}

export class UpdateUserStatusDto {
  @IsIn(['Active', 'Suspended']) status: string;
}
