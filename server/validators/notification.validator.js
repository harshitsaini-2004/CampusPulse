const { z } = require('zod');

const notificationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  unread: z.enum(['true', 'false']).optional(),
});

const notificationIdSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid notification ID'),
});

module.exports = { notificationQuerySchema, notificationIdSchema };
