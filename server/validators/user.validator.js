const { z } = require('zod');
const phoneSchema = z.string()
  .refine((value) => /^[6-9]\d{9}$/.test(value), {
    message: 'Please enter a valid 10-digit Indian mobile number.',
  });

const createStaffSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['staff', 'subadmin'], {
    errorMap: () => ({ message: 'Role must be either "staff" or "subadmin"' }),
  }),
  department: z.string().trim().optional().default('Maintenance'),
  phone: phoneSchema,
});

const changeRoleSchema = z.object({
  role: z.enum(['student', 'staff', 'subadmin'], {
    errorMap: () => ({ message: 'Role must be student, staff, or subadmin' }),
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
