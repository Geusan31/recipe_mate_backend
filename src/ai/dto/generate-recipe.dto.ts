import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class GenerateRecipeDto {
  @IsString({ message: 'Prompt harus berupa teks' })
  @IsNotEmpty({ message: 'Prompt tidak boleh kosong' })
  @MinLength(5, { message: 'Prompt minimal 5 karakter' })
  @MaxLength(500, { message: 'Prompt maksimal 500 karakter' })
  prompt: string;
}
