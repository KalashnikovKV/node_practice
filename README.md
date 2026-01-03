Create a `.env` file in the project root:
```env
DATABASE_URL=postgresql://postgres:your_password@db.xxxxx.supabase.co:5432/postgres
PORT=3000
NODE_ENV=development
JWT_SECRET=generate_random_key_minimum_32_characters
JWT_EXPIRES_IN=24h
```

**Important:** To generate a secure JWT_SECRET, run:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Copy the generated key to `.env` instead of `generate_random_key_minimum_32_characters`

Run the migration:
```bash
npm run migrate
```

Initialize roles in the database:
```bash
npm run seed
```

Start the application:
```bash
npm run dev
```

The application will be available at http://localhost:3000

## Supabase Setup

1. Create a project at https://supabase.com
2. In Settings → Database, copy the Connection String
3. Replace `[YOUR-PASSWORD]` with your password
4. Add the Connection String to `.env` as `DATABASE_URL`

## Commands

- `npm run dev` - run in development mode
- `npm run build` - build the project
- `npm start` - run in production
- `npm run migrate` - create database tables
- `npm run migrate:undo` - drop database tables
- `npm run seed` - initialize roles in the database



## Roles and Permissions

The system supports three roles with access hierarchy:

1. **student** (level 1) - minimal permissions
   - Can view list of students
   - Can view student information
   - Cannot create, update, or delete students

2. **teacher** (level 2) - medium permissions
   - All student permissions
   - Can create, update, and delete students

3. **admin** (level 3) - maximum permissions
   - All teacher permissions
   - Full access to all operations

## Database Structure

### Tables:
- **roles** - user roles (student, teacher, admin)
- **users** - system users
- **students** - students (linked to users via user_id)
- **subjects** - subjects
- **grades** - student grades by subject
