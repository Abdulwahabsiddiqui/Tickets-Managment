import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS for development (be more specific in production)
  app.enableCors({
    origin: [
      'http://localhost:3000',   // Next.js dev server
      'http://localhost:3001',   // In case frontend runs on 3000 and backend on 3001
      'http://localhost:3002',   // Additional dev port
      'http://localhost:8080',   // Additional dev port
      process.env.FRONTEND_URL,   // Environment variable for production
    ].filter(Boolean), // Remove undefined values
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders: 'Origin, X-Requested-With, Content-Type, Accept, Authorization',
  });

  // Use global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,        // Strips properties not in DTO
      forbidNonWhitelisted: true, // Throws error if non-whitelisted property found
      transform: true,        // Automatically transforms payloads to DTO instances
    })
  );

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;
  await app.listen(port);

  console.log(`Application is running on: http://localhost:${port}`);
}
bootstrap();
