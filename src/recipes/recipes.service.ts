import {
  Injectable,
  NotFoundException,
  ConflictException,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';
import { INITIAL_RECIPES } from './recipes.data';

@Injectable()
export class RecipesService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    const count = await this.prisma.recipe.count();
    if (count === 0) {
      for (const r of INITIAL_RECIPES) {
        await this.prisma.recipe.create({
          data: {
            slug: r.slug,
            title: r.title,
            description: r.description,
            category: r.category,
            categories: r.categories ?? [],
            time: r.time,
            servings: r.servings,
            difficulty: r.difficulty,
            rating: r.rating ?? 0,
            popularity: r.popularity ?? 60,
            image: r.image,
            ingredients: r.ingredients as any,
            steps: r.steps,
            tips: r.tips,
            tags: r.tags ?? [],
          },
        });
      }
    }
  }

  async create(createRecipeDto: CreateRecipeDto) {
    const existingTitle = await this.prisma.recipe.findFirst({
      where: {
        title: {
          equals: createRecipeDto.title.trim(),
          mode: 'insensitive',
        },
      },
    });
    if (existingTitle) {
      throw new ConflictException(
        `Resep dengan judul "${createRecipeDto.title}" sudah terdaftar!`,
      );
    }

    const slug =
      createRecipeDto.slug ||
      createRecipeDto.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const existingSlug = await this.prisma.recipe.findUnique({
      where: { slug },
    });
    if (existingSlug) {
      throw new ConflictException(
        `Resep dengan slug "${slug}" sudah terdaftar!`,
      );
    }

    return this.prisma.recipe.create({
      data: {
        ...createRecipeDto,
        slug,
        rating: createRecipeDto.rating ?? 0,
        popularity: createRecipeDto.popularity ?? 60,
        categories: createRecipeDto.categories ?? [
          createRecipeDto.category.toLowerCase().replace(/\s+/g, '-'),
        ],
        ingredients: createRecipeDto.ingredients as any,
        tags: createRecipeDto.tags ?? [],
      },
    });
  }

  async findAll(search?: string, category?: string) {
    const where: any = {};

    if (category) {
      where.OR = [
        { category: { equals: category, mode: 'insensitive' } },
        { categories: { has: category.toLowerCase() } },
      ];
    }

    if (search) {
      const searchFilter = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
      if (where.OR) {
        where.AND = [{ OR: where.OR }, { OR: searchFilter }];
        delete where.OR;
      } else {
        where.OR = searchFilter;
      }
    }

    return this.prisma.recipe.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(idOrSlug: string) {
    const recipe = await this.prisma.recipe.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
    });

    if (!recipe) {
      throw new NotFoundException(
        `Resep dengan ID atau slug "${idOrSlug}" tidak ditemukan!`,
      );
    }
    return recipe;
  }

  async update(idOrSlug: string, updateRecipeDto: UpdateRecipeDto) {
    const current = await this.findOne(idOrSlug);

    if (updateRecipeDto.title) {
      const conflict = await this.prisma.recipe.findFirst({
        where: {
          id: { not: current.id },
          title: {
            equals: updateRecipeDto.title.trim(),
            mode: 'insensitive',
          },
        },
      });
      if (conflict) {
        throw new ConflictException(
          `Resep dengan judul "${updateRecipeDto.title}" sudah terdaftar!`,
        );
      }
    }

    const data: any = { ...updateRecipeDto };
    if (updateRecipeDto.ingredients) {
      data.ingredients = updateRecipeDto.ingredients as any;
    }

    return this.prisma.recipe.update({
      where: { id: current.id },
      data,
    });
  }

  async remove(idOrSlug: string) {
    const current = await this.findOne(idOrSlug);

    const deleted = await this.prisma.recipe.delete({
      where: { id: current.id },
    });

    return {
      message: `Resep "${deleted.title}" berhasil dihapus.`,
      recipe: deleted,
    };
  }
}
