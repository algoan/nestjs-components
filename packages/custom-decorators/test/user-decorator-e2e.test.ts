import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestAppModule } from './helpers';

describe('E2e tests related to the User ParamDecorator', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestAppModule();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('Add successfully the user to the params', async () => {
    await request(app.getHttpServer()).get('/user').expect(200).expect({
      someId: 'id',
    });
  });
});
