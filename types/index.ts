import { PersianDate } from '@/utils/dateUtils';

export interface WorkEntry {
  id: string;
  date: string;
  entryTime: string;
  exitTime: string;
  description: string;
  hoursWorked: number;
  createdAt: number;
}

export type OvertimeType = 'overtime1' | 'overtime2' | 'nightShift' | 'fridayWork' | 'holidayWork';

export const overtimeTypeLabels: Record<OvertimeType, string> = {
  overtime1: 'اضافه‌کاری ۱',
  overtime2: 'اضافه‌کاری ۲',
  nightShift: 'شب‌کاری',
  fridayWork: 'جمعه‌کاری',
  holidayWork: 'تعطیل‌کاری',
};

export interface OvertimeEntry {
  id: string;
  type: OvertimeType;
  date: string;
  startTime: string;
  endTime: string;
  description: string;
  hours: number;
  createdAt: number;
}

export type LeaveType = 'enteghali' | 'estelaji' | 'withoutPay' | 'hourly' | 'daily';

export const leaveTypeLabels: Record<LeaveType, string> = {
  enteghali: 'استحقاقی',
  estelaji: 'استعلاجی',
  withoutPay: 'بدون حقوق',
  hourly: 'ساعتی',
  daily: 'روزانه',
};

export interface LeaveEntry {
  id: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  hours?: number;
  description: string;
  createdAt: number;
}

export interface LeaveBalance {
  totalDays: number;
  usedDays: number;
}

export interface MissionEntry {
  id: string;
  startDate: string;
  endDate: string;
  days: number;
  dailyAmount: number;
  totalAmount: number;
  description: string;
  createdAt: number;
}

export interface DeductionEntry {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
  amount: number;
  createdAt: number;
}

export interface SalaryComponents {
  baseSalary: number;
  workerBenefit: number;
  housingAllowance: number;
  maritalAllowance: number;
  childAllowance: number;
  yearsOfService: number;
  transportation: number;
  efficiency: number;
  productionBonus: number;
  specialBonus: number;
  otherBenefits: number;
}

export interface OvertimeRates {
  overtime1Rate: number;
  overtime2Rate: number;
  nightShiftRate: number;
  fridayWorkRate: number;
  holidayWorkRate: number;
}

export interface DeductionRates {
  tax: number;
  insuranceShare: number;
  loan: number;
  assistance: number;
  fine: number;
  otherDeductions: number;
}

export interface SalaryIncrease {
  id: string;
  year: number;
  percentage: number;
  applicableItems: string[];
  createdAt: number;
}

export interface Payslip {
  id: string;
  month: number;
  year: number;
  paidAmount: number;
  paymentDate: string;
  imageUri?: string;
  description: string;
  createdAt: number;
}

export interface MonthlyData {
  month: number;
  year: number;
  entries: WorkEntry[];
  overtimes: OvertimeEntry[];
  leaves: LeaveEntry[];
  missions: MissionEntry[];
  deductions: DeductionEntry[];
  payslip?: Payslip;
  calculatedGross: number;
  calculatedNet: number;
  totalDeductions: number;
}

export interface AppSettings {
  salaryComponents: SalaryComponents;
  overtimeRates: OvertimeRates;
  deductionRates: DeductionRates;
  leaveBalance: LeaveBalance;
  workHoursPerDay: number;
  workDaysPerMonth: number;
  password?: string;
  biometricEnabled: boolean;
  autoLockTimeout: number;
  autoBackup: boolean;
}

export interface AppState {
  settings: AppSettings;
  currentMonth: number;
  currentYear: number;
}
