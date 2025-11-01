import request from 'supertest';
import createApp from '../../../app';

describe('GET /api/v1/health', () => {
  const app = createApp();

  it('returns 200 and success payload', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body).toHaveProperty('message');
    expect(res.body).toHaveProperty('data');
  });
});
