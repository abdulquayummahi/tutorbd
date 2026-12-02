import { IsIn } from 'class-validator';

export class TuitionStatusDto {
  @IsIn(['approved', 'rejected']) status: string;
}

export class QualificationStatusDto {
  @IsIn(['verified', 'rejected']) status: string;
}

export class ResolveReportDto {
  @IsIn(['dismiss', 'suspend']) action: string;
}
