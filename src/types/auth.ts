// import zod
import { z } from 'zod';

// import schemas auth
import { registerSchema, loginSchema } from '../schemas/auth.schema.js';

// infer types from schemas
export type RegisterRequest = z.infer<typeof registerSchema>;
export type Loginrequest= z.infer<typeof loginSchema>;
