const { z } = require('zod');

const equipmentTypes = [
  'Desktop PC',
  'Projector',
  'Air Conditioner',
  'Network Switch',
  'UPS Inverter',
  'Lab Instrument',
  'Printer / Scanner',
  'Water Cooler',
  'Other',
];

const createEquipmentSchema = z.object({
  name: z.string().trim().min(2, 'Equipment name must be at least 2 characters').max(100),
  type: z.string().trim().min(2, 'Equipment type is required'),
  serialNo: z
    .string()
    .trim()
    .min(2, 'Serial number must be at least 2 characters')
    .max(50)
    .toUpperCase(),
  building: z.string().trim().min(1, 'Building location is required'),
  floor: z.string().trim().min(1, 'Floor is required'),
  room: z.string().trim().min(1, 'Room number is required'),
});

const updateEquipmentSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  type: z.string().trim().min(2).optional(),
  serialNo: z.string().trim().min(2).max(50).toUpperCase().optional(),
  building: z.string().trim().min(1).optional(),
  floor: z.string().trim().min(1).optional(),
  room: z.string().trim().min(1).optional(),
});

module.exports = {
  createEquipmentSchema,
  updateEquipmentSchema,
  equipmentTypes,
};

