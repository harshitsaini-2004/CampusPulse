const request = require('supertest');
const { app } = require('../server');

describe('CORS origin policy', () => {
  it('allows a configured origin and returns its Access-Control-Allow-Origin header', async () => {
    const response = await request(app)
      .get('/')
      .set('Origin', 'http://localhost:5173');

    expect(response.statusCode).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(response.headers['access-control-allow-credentials']).toBe('true');
  });

  it('rejects a random origin with a clear 403 JSON response', async () => {
    const response = await request(app)
      .get('/')
      .set('Origin', 'https://random.example.com');

    expect(response.statusCode).toBe(403);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
    expect(response.body).toEqual(expect.objectContaining({
      success: false,
      message: 'Origin not allowed',
    }));
  });
});
