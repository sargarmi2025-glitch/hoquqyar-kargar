import { storageService } from './storageService';
import {
  AppSettings,
  OvertimeEntry,
  WorkEntry,
  MissionEntry,
  DeductionEntry,
} from '@/types';

export interface MonthlySalaryResult {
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
  totalBenefits: number;
  overtime1Amount: number;
  overtime2Amount: number;
  nightShiftAmount: number;
  fridayWorkAmount: number;
  holidayWorkAmount: number;
  totalOvertime: number;
  missionAmount: number;
  grossSalary: number;
  tax: number;
  insuranceShare: number;
  loan: number;
  assistance: number;
  fine: number;
  otherDeductions: number;
  deductionFromWork: number;
  totalDeductions: number;
  netSalary: number;
  totalWorkedHours: number;
  totalOvertimeHours: number;
  totalWorkDays: number;
  expectedWorkDays: number;
}

export async function calculateMonthlySalary(
  year: number,
  month: number
): Promise<MonthlySalaryResult> {
  const settings = await storageService.getSettings();
  const workEntries = await storageService.getWorkEntries(year, month);
  const overtimeEntries = await storageService.getOvertimeEntries(year, month);
  const missionEntries = await storageService.getMissionEntries(year, month);
  const deductionEntries = await storageService.getDeductionEntries(year, month);

  const { salaryComponents, overtimeRates, deductionRates, workHoursPerDay, workDaysPerMonth } =
    settings;

  const totalWorkedHours = workEntries.reduce((sum, e) => sum + e.hoursWorked, 0);
  const expectedHours = workDaysPerMonth * workHoursPerDay;
  const hourRate = salaryComponents.baseSalary / (workDaysPerMonth * workHoursPerDay);

  const totalBenefits =
    salaryComponents.workerBenefit +
    salaryComponents.housingAllowance +
    salaryComponents.maritalAllowance +
    salaryComponents.childAllowance +
    salaryComponents.yearsOfService +
    salaryComponents.transportation +
    salaryComponents.efficiency +
    salaryComponents.productionBonus +
    salaryComponents.specialBonus +
    salaryComponents.otherBenefits;

  const overtime1Entries = overtimeEntries.filter((e) => e.type === 'overtime1');
  const overtime2Entries = overtimeEntries.filter((e) => e.type === 'overtime2');
  const nightShiftEntries = overtimeEntries.filter((e) => e.type === 'nightShift');
  const fridayWorkEntries = overtimeEntries.filter((e) => e.type === 'fridayWork');
  const holidayWorkEntries = overtimeEntries.filter((e) => e.type === 'holidayWork');

  const overtime1Amount =
    overtime1Entries.reduce((sum, e) => sum + e.hours * overtimeRates.overtime1Rate, 0);
  const overtime2Amount =
    overtime2Entries.reduce((sum, e) => sum + e.hours * overtimeRates.overtime2Rate, 0);
  const nightShiftAmount =
    nightShiftEntries.reduce((sum, e) => sum + e.hours * overtimeRates.nightShiftRate, 0);
  const fridayWorkAmount =
    fridayWorkEntries.reduce((sum, e) => sum + e.hours * overtimeRates.fridayWorkRate, 0);
  const holidayWorkAmount =
    holidayWorkEntries.reduce((sum, e) => sum + e.hours * overtimeRates.holidayWorkRate, 0);

  const totalOvertime =
    overtime1Amount + overtime2Amount + nightShiftAmount + fridayWorkAmount + holidayWorkAmount;
  const totalOvertimeHours = overtimeEntries.reduce((sum, e) => sum + e.hours, 0);

  const missionAmount = missionEntries.reduce((sum, e) => sum + e.totalAmount, 0);

  const deductionFromWork =
    deductionEntries.reduce((sum, e) => sum + e.amount, 0) +
    (expectedHours > totalWorkedHours ? (expectedHours - totalWorkedHours) * hourRate : 0);

  const grossSalary =
    salaryComponents.baseSalary + totalBenefits + totalOvertime + missionAmount - deductionFromWork;

  const totalDeductions =
    deductionRates.tax +
    deductionRates.insuranceShare +
    deductionRates.loan +
    deductionRates.assistance +
    deductionRates.fine +
    deductionRates.otherDeductions;

  const netSalary = grossSalary - totalDeductions;

  return {
    baseSalary: salaryComponents.baseSalary,
    workerBenefit: salaryComponents.workerBenefit,
    housingAllowance: salaryComponents.housingAllowance,
    maritalAllowance: salaryComponents.maritalAllowance,
    childAllowance: salaryComponents.childAllowance,
    yearsOfService: salaryComponents.yearsOfService,
    transportation: salaryComponents.transportation,
    efficiency: salaryComponents.efficiency,
    productionBonus: salaryComponents.productionBonus,
    specialBonus: salaryComponents.specialBonus,
    otherBenefits: salaryComponents.otherBenefits,
    totalBenefits,
    overtime1Amount,
    overtime2Amount,
    nightShiftAmount,
    fridayWorkAmount,
    holidayWorkAmount,
    totalOvertime,
    missionAmount,
    grossSalary,
    tax: deductionRates.tax,
    insuranceShare: deductionRates.insuranceShare,
    loan: deductionRates.loan,
    assistance: deductionRates.assistance,
    fine: deductionRates.fine,
    otherDeductions: deductionRates.otherDeductions,
    deductionFromWork,
    totalDeductions,
    netSalary,
    totalWorkedHours,
    totalOvertimeHours,
    totalWorkDays: workEntries.length,
    expectedWorkDays: workDaysPerMonth,
  };
}

export async function getCurrentMonthAccrued(): Promise<number> {
  const now = new Date();
  const jalaaliModule = await import('jalaali-js');
  const { jy, jm, jd } = jalaaliModule.toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());

  const salaryResult = await calculateMonthlySalary(jy, jm);

  const expectedTotal = salaryResult.baseSalary + salaryResult.totalBenefits;
  const daysInMonth = jm <= 6 ? 31 : jm >= 7 && jm <= 11 ? 30 : 29;

  const accruedBase = (expectedTotal / daysInMonth) * jd;
  const accrued = accruedBase + salaryResult.totalOvertime + salaryResult.missionAmount;

  return Math.round(accrued - salaryResult.totalDeductions);
}

export async function estimateEndOfMonthSalary(): Promise<number> {
  const now = new Date();
  const jalaaliModule = await import('jalaali-js');
  const { jy, jm } = jalaaliModule.toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());

  const salaryResult = await calculateMonthlySalary(jy, jm);
  return salaryResult.netSalary;
}
