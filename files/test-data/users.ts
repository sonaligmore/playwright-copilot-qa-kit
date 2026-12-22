import { uniqueEmail, validPassword } from '../utils/unique';

export interface User {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export function buildUser(overrides: Partial<User> = {}): User {
  return {
    firstName: 'Test',
    lastName: 'User',
    email: uniqueEmail(),
    password: validPassword(),
    ...overrides,
  };
}
