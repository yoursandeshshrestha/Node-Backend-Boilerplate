import request from 'supertest';
import createApp from '../../../app';

describe('User Routes', () => {
  const app = createApp();

  describe('GET /api/v1/users', () => {
    it('returns 200 and list of users with pagination', async () => {
      const res = await request(app).get('/api/v1/users');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('message');
      expect(res.body).toHaveProperty('data');
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body).toHaveProperty('meta');
      expect(res.body.meta).toHaveProperty('page');
      expect(res.body.meta).toHaveProperty('limit');
      expect(res.body.meta).toHaveProperty('total');
      expect(res.body.meta).toHaveProperty('totalPages');
    });

    it('supports pagination parameters', async () => {
      const res = await request(app).get('/api/v1/users?page=1&limit=5');

      expect(res.status).toBe(200);
      expect(res.body.meta.page).toBe(1);
      expect(res.body.meta.limit).toBe(5);
    });

    it('supports search parameter', async () => {
      const res = await request(app).get('/api/v1/users?search=john');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
    });
  });

  describe('GET /api/v1/users/:id', () => {
    it('returns 200 and user data for valid ID', async () => {
      const res = await request(app).get('/api/v1/users/1');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('data');
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data).toHaveProperty('email');
      expect(res.body.data).toHaveProperty('name');
    });

    it('returns 404 for non-existent user', async () => {
      const res = await request(app).get('/api/v1/users/999');

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('success', false);
    });
  });

  describe('POST /api/v1/users', () => {
    it('creates a new user and returns 201', async () => {
      const newUser = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'password123',
        role: 'user',
      };

      const res = await request(app).post('/api/v1/users').send(newUser);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('data');
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.email).toBe(newUser.email);
      expect(res.body.data.name).toBe(newUser.name);
    });

    it('returns 409 for duplicate email', async () => {
      const duplicateUser = {
        email: 'john@example.com', // Already exists
        name: 'Duplicate User',
        password: 'password123',
      };

      const res = await request(app).post('/api/v1/users').send(duplicateUser);

      expect(res.status).toBe(409);
      expect(res.body).toHaveProperty('success', false);
    });
  });

  describe('PUT /api/v1/users/:id', () => {
    it('updates user and returns 200', async () => {
      const updateData = {
        name: 'Updated Name',
      };

      const res = await request(app).put('/api/v1/users/1').send(updateData);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('data');
      expect(res.body.data.name).toBe(updateData.name);
    });

    it('returns 404 for non-existent user', async () => {
      const updateData = {
        name: 'Updated Name',
      };

      const res = await request(app).put('/api/v1/users/999').send(updateData);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('success', false);
    });
  });

  describe('DELETE /api/v1/users/:id', () => {
    it('deletes user and returns 200', async () => {
      // First create a user to delete
      const newUser = {
        email: 'delete-me@example.com',
        name: 'Delete Me',
        password: 'password123',
      };

      const createRes = await request(app).post('/api/v1/users').send(newUser);
      const userId = createRes.body.data.id;

      // Now delete the user
      const res = await request(app).delete(`/api/v1/users/${userId}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('success', true);
    });

    it('returns 404 for non-existent user', async () => {
      const res = await request(app).delete('/api/v1/users/999');

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('success', false);
    });
  });
});
