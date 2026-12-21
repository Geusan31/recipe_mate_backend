import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { GenerateRecipeDto } from './dto/generate-recipe.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @UseGuards(JwtAuthGuard)
  @Post('generate-recipe')
  generateRecipe(@Body() dto: GenerateRecipeDto) {
    return this.aiService.generateRecipeDraft(dto);
  }
}
