import { Request, Response, NextFunction } from 'express';
import { Schema } from 'joi';
import { validateData } from '../utils/validator';
import { ValidationError } from '../errors/AppError';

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

function normalizeRequestBody(body: any): any {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const normalized: any = { ...body };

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
    normalized.name = normalized.name.trim();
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
      const errorMessages = error.details.map(detail => detail.message).join(', ');
      throw new ValidationError('Invalid parameters', { details: errorMessages });
    }

    if (value && typeof value === 'object') {
      Object.assign(req.params, value);
    }
    next();
  };
}

function normalizeParams(params: any): any {
  if (!params || typeof params !== 'object') {
    return params;
  }

  const normalized: any = {};
  for (const key in params) {
    if (params.hasOwnProperty(key)) {
      const paramValue = params[key];
      normalized[key] = paramValue !== undefined && paramValue !== null 
        ? String(paramValue) 
        : paramValue;
    }
  }

  return normalized;
}

