import { Request, Response, NextFunction } from 'express';
import { Schema } from 'joi';
import Joi from 'joi';
import { validateData } from '../utils/validator';
import { ValidationError } from '../errors/AppError';

function formatValidationError(error: Joi.ValidationError): string {
  return error.details.map(detail => detail.message).join(', ');
}

export function validate(schema: Schema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const normalizedBody = normalizeRequestBody(req.body);
    const { error, value } = validateData(schema, normalizedBody);

    if (error) {
      throw new ValidationError('Validation failed', { details: error });
    }

    req.body = value;
    next();
  };
}

interface NormalizedBody {
  age?: number;
  group?: string | number;
  name?: string;
  [key: string]: unknown;
}

function normalizeRequestBody(body: unknown): NormalizedBody {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return body as NormalizedBody;
  }

  const normalized: NormalizedBody = { ...body as Record<string, unknown> };

  if (normalized.age !== undefined) {
    if (typeof normalized.age === 'string') {
      const ageNum = parseInt(normalized.age, 10);
      if (isNaN(ageNum)) {
        delete normalized.age;
      } else {
        normalized.age = ageNum;
      }
    } else if (typeof normalized.age !== 'number') {
      const ageNum = Number(normalized.age);
      if (isNaN(ageNum)) {
        delete normalized.age;
      } else {
        normalized.age = Math.floor(ageNum);
      }
    } else {
      normalized.age = Math.floor(normalized.age);
    }
  }

  if (normalized.group !== undefined) {
    if (typeof normalized.group === 'number') {
      normalized.group = String(normalized.group);
    } else if (normalized.group === '') {
      delete normalized.group;
    } else {
      normalized.group = String(normalized.group).trim();
    }
  }

  if (normalized.name !== undefined && typeof normalized.name === 'string') {
    const trimmedName = normalized.name.trim();
    if (trimmedName === '') {
      delete normalized.name;
    } else {
      normalized.name = trimmedName;
    }
  }

  return normalized;
}

export function validateParams(schema: Schema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const normalizedParams = normalizeParams(req.params);
    
    const { error, value } = schema.validate(normalizedParams, {
      abortEarly: false,
      stripUnknown: false,
      convert: true,
      allowUnknown: true
    });

    if (error) {
      const errorMessages = formatValidationError(error);
      throw new ValidationError('Invalid parameters', { details: errorMessages });
    }

    if (value && typeof value === 'object') {
      Object.assign(req.params, value);
    }
    next();
  };
}

function normalizeParams(params: unknown): Record<string, string | undefined> {
  if (!params || typeof params !== 'object' || Array.isArray(params)) {
    return {};
  }

  const normalized: Record<string, string | undefined> = {};
  const paramsObj = params as Record<string, unknown>;
  
  for (const key in paramsObj) {
    if (Object.prototype.hasOwnProperty.call(paramsObj, key)) {
      const paramValue = paramsObj[key];
      normalized[key] = paramValue !== undefined && paramValue !== null 
        ? String(paramValue) 
        : undefined;
    }
  }

  return normalized;
}

