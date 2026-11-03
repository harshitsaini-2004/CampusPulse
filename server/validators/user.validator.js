const { z } = require('zod');

const createStaffSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['staff', 'admin'], {
    errorMap: () => ({ message: 'Role must be either "staff" or "admin"' }),
  }),
  department: z.string().trim().optional().default('Maintenance'),
  phone: z.string().trim().optional().default(''),
});

const changeRoleSchema = z.object({
  role: z.enum(['student', 'staff', 'admin'], {
    errorMap: () => ({ message: 'Role must be student, staff, or admin' }),
  }),
});

const toggleStatusSchema = z.object({
  isActive: z.boolean({
    required_error: 'isActive boolean flag is required',
  }),
});

module.exports = {
  createStaffSchema,
  changeRoleSchema,
  toggleStatusSchema,
};

