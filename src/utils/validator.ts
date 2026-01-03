import Joi from 'joi';
import passwordComplexity from 'joi-password-complexity';
import { MIN_AGE, MAX_AGE, MIN_NAME_LENGTH, MAX_NAME_LENGTH } from '../config/constants';
import { UserRole } from '../types/UserRole';

const uuidSchema = Joi.string()
  .uuid()
  .required()
  .messages({
    'string.empty': 'ID cannot be empty',
    'any.required': 'ID is required',
    'string.guid': 'ID must be a valid UUID'
  });

const emailSchema = Joi.string()
  .trim()
  .email()
  .lowercase()
  .required()
  .messages({
    'string.empty': 'Email cannot be empty',
    'string.email': 'Email must be a valid email address',
    'any.required': 'Email is required'
  });

const nameSchema = Joi.string()
  .trim()
  .min(MIN_NAME_LENGTH)
  .max(MAX_NAME_LENGTH)
  .required()
  .messages({
    'string.empty': 'Name cannot be empty',
    'string.min': `Name must be at least ${MIN_NAME_LENGTH} character(s) long`,
    'string.max': `Name must not exceed ${MAX_NAME_LENGTH} characters`,
    'any.required': 'Name is required'
  });

export const createStudentSchema = Joi.object({
  name: nameSchema,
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
    }),
  userId: uuidSchema.required().messages({
    'string.guid': 'UserId must be a valid UUID',
    'any.required': 'UserId is required'
  })
});

export const updateStudentSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(MIN_NAME_LENGTH)
    .max(MAX_NAME_LENGTH)
    .optional()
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
      Joi.number()
    )
    .optional()
    .messages({
      'alternatives.match': 'Group must be a string or number'
    }),
  userId: uuidSchema.optional().disallow('').messages({
    'string.guid': 'UserId must be a valid UUID',
    'any.invalid': 'UserId cannot be an empty string'
  })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

export const replaceStudentsSchema = Joi.array()
  .items(createStudentSchema)
  .min(0)
  .required()
  .messages({
    'array.base': 'Students must be an array',
    'any.required': 'Students array is required'
  });

export const idSchema = Joi.object({
  id: uuidSchema
}).unknown(true);

export const registerSchema = Joi.object({
  name: nameSchema,
  surname: nameSchema.messages({
    'string.empty': 'Surname cannot be empty',
    'string.min': `Surname must be at least ${MIN_NAME_LENGTH} character(s) long`,
    'string.max': `Surname must not exceed ${MAX_NAME_LENGTH} characters`,
    'any.required': 'Surname is required'
  }),
  email: emailSchema,
  password: passwordComplexity({
    min: 8,
    max: 255,
    lowerCase: 1,
    upperCase: 1,
    numeric: 1,
    symbol: 1,
    requirementCount: 4
  }).required().messages({
    'string.empty': 'Password cannot be empty',
    'any.required': 'Password is required'
  }),
  roleName: Joi.string()
    .trim()
    .valid(...Object.values(UserRole))
    .optional()
    .custom((value) => {
      if (typeof value === 'string' && Object.values(UserRole).includes(value as UserRole)) {
        return value as UserRole;
      }
      return value;
    })
    .messages({
      'any.only': `Role must be one of: ${Object.values(UserRole).join(', ')}`
    })
});

export const loginSchema = Joi.object({
  email: emailSchema,
  password: Joi.string()
    .required()
    .messages({
      'string.empty': 'Password cannot be empty',
      'any.required': 'Password is required'
    })
});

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

