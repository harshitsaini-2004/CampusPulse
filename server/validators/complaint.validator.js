const { z } = require('zod');

const categories = [
  'Electrical',
  'Plumbing',
  'Network',
  'Furniture',
  'Cleanliness',
  'Lab Equipment',
  'Other',
];

const priorities = ['Low', 'Medium', 'High', 'Critical'];
const statuses = ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Escalated'];

const createComplaintSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Title must be at least 5 characters')
    .max(150, 'Title cannot exceed 150 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters long'),
  category: z.enum(categories, {
    errorMap: () => ({
      message: `Category must be one of: ${categories.join(', ')}`,
    }),
  }),
  priority: z.enum(priorities).optional().default('Medium'),
  building: z.string().trim().min(1, 'Building is required'),
  floor: z.string().trim().min(1, 'Floor is required'),
  room: z.string().trim().min(1, 'Room or area number is required'),
  equipment: z.string().trim().optional().nullable(),
});

const updateStatusSchema = z.object({
  status: z.enum(statuses, {
    errorMap: () => ({
      message: `Status must be one of: ${statuses.join(', ')}`,
    }),
  }),
  note: z.string().trim().optional().default(''),
});

const assignComplaintSchema = z.object({
  staffId: z.string().trim().min(1, 'Staff user ID is required'),
  note: z.string().trim().optional(),
});

const rateComplaintSchema = z.object({
  rating: z
    .number({ invalid_type_error: 'Rating must be a number between 1 and 5' })
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating cannot exceed 5'),
  feedback: z.string().trim().optional().default(''),
});

const addRemarkSchema = z.object({
  note: z.string().trim().min(1, 'Remark note cannot be empty'),
});

const updateComplaintSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(150, 'Title cannot exceed 150 characters'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters long'),
  category: z.enum(categories, {
    errorMap: () => ({ message: `Category must be one of: ${categories.join(', ')}` }),
  }),
  priority: z.enum(priorities),
  building: z.string().trim().min(1, 'Building is required'),
  floor: z.string().trim().min(1, 'Floor is required'),
  room: z.string().trim().min(1, 'Room or area number is required'),
});

module.exports = {
  createComplaintSchema,
  updateComplaintSchema,
  updateStatusSchema,
  assignComplaintSchema,
  rateComplaintSchema,
  addRemarkSchema,
  categories,
  priorities,
  statuses,
};
