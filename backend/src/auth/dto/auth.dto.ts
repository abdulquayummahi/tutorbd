import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { LowerCase, Phone, PHONE, Trim } from '../../common/transforms';

class RegisterDto {
  @LowerCase() @IsEmail() email: string;
  // bcrypt ignores everything after 72 bytes.
  @IsString() @MinLength(8) @MaxLength(72) password: string;
  @Phone()
  @Matches(PHONE, { message: 'Invalid Bangladeshi phone number' })
  phone: string;
  @Trim() @IsString() @IsNotEmpty() address: string;
}

export class RegisterStudentDto extends RegisterDto {
  @Trim() @IsString() @IsNotEmpty() firstName: string;
  @Trim() @IsString() @IsNotEmpty() lastName: string;
  @Trim() @IsString() @IsNotEmpty() gradeLevel: string;
}

export class RegisterTutorDto extends RegisterDto {
  @Trim() @IsString() @IsNotEmpty() fullName: string;
  @Trim() @IsString() @IsNotEmpty() highestEducation: string;
  @Trim() @IsString() @IsNotEmpty() preferredSubjects: string;
}

export class LoginDto {
  @ValidateIf((dto: LoginDto) => !dto.phone)
  @LowerCase()
  @IsEmail()
  email?: string;
  @IsOptional()
  @Phone()
  @Matches(PHONE, { message: 'Enter a valid email or phone number' })
  phone?: string;
  @IsString() @IsNotEmpty() password: string;
}
