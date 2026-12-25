import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';

let cachedApp: any;

async function createApp() {
  if (!cachedApp) {
    const app = await NestFactory.create(AppModule);

    // Security header (helmet): memasang Content-Security-Policy,
    // X-Content-Type-Options, X-Frame-Options, dll. pada setiap response,
    // sehingga browser menolak sniffing MIME, clickjacking, dan injeksi script.
    app.use(helmet());

    // CORS hanya untuk origin frontend yang dikenal (bukan '*'). Origin yang
    // tidak terdaftar tidak akan diberi akses membaca response API.
    app.enableCors({
      origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      credentials: true,
    });

    // Enable ValidationPipe globally for class-validator DTOs
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );

    await app.init();
    cachedApp = app.getHttpAdapter().getInstance();
  }
  return cachedApp;
}

export default async function handler(req: any, res: any) {
  const app = await createApp();
  return app(req, res);
}

if (!process.env.VERCEL) {
  createApp().then((app) => {
    const port = process.env.PORT ?? 3000;
    app.listen(port, () => {
      console.log(`🚀 RecipeMate Backend is running on: http://localhost:${port}`);
    });
  });
}
