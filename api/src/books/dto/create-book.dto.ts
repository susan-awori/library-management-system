import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  author!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  isbn!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1000000)
  totalCopies!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  genreId!: number;
}
