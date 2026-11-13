const { z } = require('zod');

const VALID_PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

/** Update SLA hours for one priority level */
const updateSLASchema = z.object({
  hours: z
    .number({ required_error: 'hours is required', invalid_type_error: 'hours must be a number' })
    .int('hours must be an integer')
    .min(1, 'Minimum SLA is 1 hour')
    .max(720, 'Maximum SLA is 720 hours (30 days)'),
    recalculateOpen: z.boolean().optional().default(false),
});

/** Validate :priority param */
const priorityParamSchema = z.object({
  priority: z.enum(VALID_PRIORITIES, {
    errorMap: () => ({
      message: `priority must be one of: ${VALID_PRIORITIES.join(', ')}`,
    }),
  }),
});

module.exports = { updateSLASchema, priorityParamSchema };
