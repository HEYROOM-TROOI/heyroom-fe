/* eslint-disable */
import type { UserCreateBodyRole } from './userCreateBodyRole';

export interface UserCreateBody {
  email: string;
  /**
   * @minLength 8
   * @maxLength 128
   */
  password: string;
  /**
   * @minLength 3
   * @maxLength 50
   */
  username?: string;
  /**
   * @minLength 1
   * @maxLength 100
   */
  first_name?: string;
  /**
   * @minLength 1
   * @maxLength 100
   */
  last_name?: string;
  phone?: string;
  role?: UserCreateBodyRole;
}
