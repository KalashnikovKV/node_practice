import swaggerJsdoc from 'swagger-jsdoc';
import { appConfig } from './app.config';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Students Management API',
      version: '1.0.0',
      description: 'API for managing students with authentication and authorization',
      contact: {
        name: 'API Support'
      }
    },
    servers: [
      {
        url: `http://localhost:${appConfig.port}`,
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Unique user identifier'
            },
            name: {
              type: 'string',
              description: 'User name'
            },
            surname: {
              type: 'string',
              description: 'User surname'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email'
            },
            roleId: {
              type: 'string',
              format: 'uuid',
              description: 'Role identifier'
            }
          }
        },
        Student: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Unique student identifier'
            },
            name: {
              type: 'string',
              description: 'Student name'
            },
            age: {
              type: 'integer',
              description: 'Student age'
            },
            group: {
              type: 'string',
              description: 'Student group'
            },
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'User identifier'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'surname', 'email', 'password'],
          properties: {
            name: {
              type: 'string',
              description: 'Name'
            },
            surname: {
              type: 'string',
              description: 'Surname'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email'
            },
            password: {
              type: 'string',
              format: 'password',
              description: 'Password'
            },
            roleName: {
              type: 'string',
              enum: ['student', 'teacher', 'admin'],
              description: 'User role'
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'Email'
            },
            password: {
              type: 'string',
              format: 'password',
              description: 'Password'
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            token: {
              type: 'string',
              description: 'JWT token'
            },
            user: {
              $ref: '#/components/schemas/User'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message'
            },
            message: {
              type: 'string',
              description: 'Detailed error message'
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Auth',
        description: 'Authentication endpoints'
      },
      {
        name: 'Students',
        description: 'Student management endpoints'
      },
      {
        name: 'Health',
        description: 'Server health check endpoints'
      }
    ]
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts']
};

export const swaggerSpec = swaggerJsdoc(options);

