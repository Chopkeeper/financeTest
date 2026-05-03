export enum UserRole {
  ADMIN = 'admin',
  EMPLOYEE = 'employee',
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  email: string;
  name: string;
  department?: string;
}

export interface Payslip {
  id: string;
  user_id: string;
  month: number;
  year: number;
  base_salary: number;
  ot_pay: number;
  bonus: number;
  allowance: number;
  tax_deduction: number;
  social_security: number;
  other_deductions: number;
  net_salary: number;
  payment_date: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
}
