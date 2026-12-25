import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { signJwt } from './jwt.helper';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('Email sudah terdaftar!');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email.toLowerCase(),
        password: hashedPassword,
      },
    });

    return {
      message: 'Registrasi berhasil!',
      user: { id: user.id, name: user.name, email: user.email },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (!user) {
      throw new UnauthorizedException('Email atau password salah!');
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Email atau password salah!');
    }

    const payload = { sub: user.id, email: user.email, name: user.name };
    const accessToken = signJwt(
      payload,
      process.env.JWT_SECRET ?? 'recipemate-dev-secret-ganti-di-production',
    );

    return {
      accessToken,
      user: { id: user.id, name: user.name, email: user.email },
    };
  }
}
