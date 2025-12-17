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
  isDevelopment: envVars.NODE_ENV === 'development',
  isProduction: envVars.NODE_ENV === 'production',
  isTest: envVars.NODE_ENV === 'test'
};

