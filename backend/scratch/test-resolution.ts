import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { UsersService } from '../src/users/users.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  const orgId = 'test-org-id'; // You need a real ID if testing against DB
  const name = 'John Smith';
  
  console.log(`Searching for '${name}' in org '${orgId}'...`);
  const user = await usersService.findByNamePartial(name, orgId);
  
  if (user) {
    console.log(`SUCCESS: Resolved to ${user.email}`);
  } else {
    console.log(`FAILED: No user found`);
  }

  await app.close();
}

bootstrap();
