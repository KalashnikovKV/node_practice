import dotenv from 'dotenv';
import Joi from 'joi';

dotenv.config();

const envSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number()
    .integer()
    .min(1)
    .max(65535)
    .default(3000),
  DATABASE_URL: Joi.string()
    .required()
    .uri()
    .messages({
      'string.empty': 'DATABASE_URL is required',
      'any.required': 'DATABASE_URL is required',
      'string.uri': 'DATABASE_URL must be a valid URI'
    }),
  JWT_SECRET: Joi.string()
    .min(32)
    .optional()
    .messages({
      'string.min': 'JWT_SECRET must be at least 32 characters long'
    }),
  JWT_EXPIRES_IN: Joi.string()
    .default('24h'),
  BCRYPT_ROUNDS: Joi.number()
    .integer()
    .min(10)
    .max(15)
    .default(12)
    .messages({
      'number.base': 'BCRYPT_ROUNDS must be a number',
      'number.integer': 'BCRYPT_ROUNDS must be an integer',
      'number.min': 'BCRYPT_ROUNDS must be at least 10',
      'number.max': 'BCRYPT_ROUNDS must not exceed 15'
    })
}).unknown(true);

const { error, value: envVars } = envSchema.validate(process.env);

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

export const appConfig = {
  env: envVars.NODE_ENV as 'development' | 'production' | 'test',
  port: envVars.PORT as number,
  database: {
    url: envVars.DATABASE_URL as string
  },
  jwt: {
    secret: (envVars.JWT_SECRET as string) || '',
    expiresIn: envVars.JWT_EXPIRES_IN as string
  },
  bcrypt: {
    rounds: envVars.BCRYPT_ROUNDS as number
  },
  isDevelopment: envVars.NODE_ENV === 'development',
  isProduction: envVars.NODE_ENV === 'production',
  isTest: envVars.NODE_ENV === 'test'
};

