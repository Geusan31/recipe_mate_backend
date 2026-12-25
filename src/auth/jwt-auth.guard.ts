import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { verifyJwt } from './jwt.helper';

const JWT_SECRET =
  process.env.JWT_SECRET ?? 'recipemate-dev-secret-ganti-di-production';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers?.authorization as string | undefined;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token tidak ditemukan.');
    }

    const token = authHeader.slice(7);
    try {
      const payload = verifyJwt(token, JWT_SECRET);
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Token tidak valid atau kadaluarsa.');
    }
  }
}
