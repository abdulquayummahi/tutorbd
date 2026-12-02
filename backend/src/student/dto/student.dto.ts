import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';
import { Phone, PHONE, Trim } from '../../common/transforms';

export class UpdateStudentProfileDto {
  @IsOptional() @Trim() @IsString() @IsNotEmpty() firstName?: string;
  @IsOptional() @Trim() @IsString() @IsNotEmpty() lastName?: string;
  @IsOptional()
  @Phone()
  @Matches(PHONE, { message: 'Invalid Bangladeshi phone number' })
  phone?: string;
  @IsOptional() @Trim() @IsString() @IsNotEmpty() address?: string;
}
