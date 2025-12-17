import Joi from 'joi';
import { MIN_AGE, MAX_AGE, MIN_NAME_LENGTH, MAX_NAME_LENGTH } from '../config/constants';

export const createStudentSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(MIN_NAME_LENGTH)
    .max(MAX_NAME_LENGTH)
    .required()
    .messages({
      'string.empty': 'Name cannot be empty',
      'string.min': `Name must be at least ${MIN_NAME_LENGTH} character(s) long`,
      'string.max': `Name must not exceed ${MAX_NAME_LENGTH} characters`,
      'any.required': 'Name is required'
    }),
  age: Joi.number()
    .integer()
    .min(MIN_AGE)
    .max(MAX_AGE)
    .required()
    .messages({
      'number.base': 'Age must be a number',
      'number.integer': 'Age must be an integer',
      'number.min': `Age must be at least ${MIN_AGE}`,
      'number.max': `Age must not exceed ${MAX_AGE}`,
      'any.required': 'Age is required'
    }),
  group: Joi.alternatives()
    .try(
      Joi.string().trim().min(1),
      Joi.number()
    )
    .required()
    .messages({
      'alternatives.match': 'Group must be a string or number',
      'any.required': 'Group is required'
    })
});

export const updateStudentSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(MIN_NAME_LENGTH)
    .max(MAX_NAME_LENGTH)
    .optional()
    .allow('')
    .messages({
      'string.empty': 'Name cannot be empty',
      'string.min': `Name must be at least ${MIN_NAME_LENGTH} character(s) long`,
      'string.max': `Name must not exceed ${MAX_NAME_LENGTH} characters`
    }),
  age: Joi.number()
    .integer()
    .min(MIN_AGE)
    .max(MAX_AGE)
    .optional()
    .messages({
      'number.base': 'Age must be a number',
      'number.integer': 'Age must be an integer',
      'number.min': `Age must be at least ${MIN_AGE}`,
      'number.max': `Age must not exceed ${MAX_AGE}`
    }),
  group: Joi.alternatives()
    .try(
      Joi.string().trim().min(1),
      Joi.number(),
      Joi.string().allow('')
    )
    .optional()
    .messages({
      'alternatives.match': 'Group must be a string or number'
    })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

export const replaceStudentsSchema = Joi.array()
  .items(createStudentSchema)
  .required()
  .messages({
    'array.base': 'Students must be an array',
    'any.required': 'Students array is required'
  });

export const idSchema = Joi.object({
  id: Joi.string()
    .required()
    .messages({
      'string.empty': 'ID cannot be empty',
      'any.required': 'ID is required',
      'string.base': 'ID must be a string'
    })
}).unknown(true);

export function validateData<T>(schema: Joi.Schema, data: unknown): { error?: string; value?: T } {
  const { error, value } = schema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
    convert: true
  });

  if (error) {
    const errorMessages = error.details.map(detail => detail.message).join(', ');
    return { error: errorMessages };
  }

  return { value: value as T };
}

