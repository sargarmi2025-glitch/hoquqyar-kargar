import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  WorkEntry,
  OvertimeEntry,
  LeaveEntry,
  MissionEntry,
  DeductionEntry,
  AppSettings,
  SalaryIncrease,
  Payslip,
  OvertimeType,
  LeaveType,
} from '@/types';

const KEYS = {
  WORK_ENTRIES: 'work_entries',
  OVERTIME_ENTRIES: 'overtime_entries',
  LEAVE_ENTRIES: 'leave_entries',
  MISSION_ENTRIES: 'mission_entries',
  DEDUCTION_ENTRIES: 'deduction_entries',
  SETTINGS: 'settings',
  SALARY_INCREASES: 'salary_increases',
  PAYSLIPS: 'payslips',
};

const generateId = (): string => Date.now().toString(36) + Math.random().toString(36).substr(2);

const defaultSettings: AppSettings = {
  salaryComponents: {
    baseSalary: 15000000,
    workerBenefit: 2000000,
    housingAllowance: 1500000,
    maritalAllowance: 1000000,
    childAllowance: 500000,
    yearsOfService: 1000000,
    transportation: 800000,
    efficiency: 500000,
    productionBonus: 600000,
    specialBonus: 400000,
    otherBenefits: 0,
  },
  overtimeRates: {
    overtime1Rate: 95000,
    overtime2Rate: 120000,
    nightShiftRate: 110000,
    fridayWorkRate: 140000,
    holidayWorkRate: 150000,
  },
  deductionRates: {
    tax: 0,
    insuranceShare: 500000,
    loan: 0,
    assistance: 0,
    fine: 0,
    otherDeductions: 0,
  },
  leaveBalance: {
    totalDays: 30,
    usedDays: 0,
  },
  workHoursPerDay: 8,
  workDaysPerMonth: 22,
  biometricEnabled: false,
  autoLockTimeout: 5,
  autoBackup: false,
};

async function getData<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
}

async function setData<T>(key: string, data: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

export const storageService = {
  async getSettings(): Promise<AppSettings> {
    return getData<AppSettings>(KEYS.SETTINGS, defaultSettings);
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    await setData(KEYS.SETTINGS, settings);
  },

  async getWorkEntries(year: number, month: number): Promise<WorkEntry[]> {
    const all = await getData<WorkEntry[]>(KEYS.WORK_ENTRIES, []);
    return all.filter((e) => {
      const [y, m] = e.date.split('/').map(Number);
      return y === year && m === month;
    });
  },

  async getAllWorkEntries(): Promise<WorkEntry[]> {
    return getData<WorkEntry[]>(KEYS.WORK_ENTRIES, []);
  },

  async addWorkEntry(entry: Omit<WorkEntry, 'id' | 'createdAt'>): Promise<WorkEntry> {
    const all = await getData<WorkEntry[]>(KEYS.WORK_ENTRIES, []);
    const newEntry: WorkEntry = {
      ...entry,
      id: generateId(),
      createdAt: Date.now(),
    };
    all.push(newEntry);
    await setData(KEYS.WORK_ENTRIES, all);
    return newEntry;
  },

  async updateWorkEntry(entry: WorkEntry): Promise<void> {
    const all = await getData<WorkEntry[]>(KEYS.WORK_ENTRIES, []);
    const index = all.findIndex((e) => e.id === entry.id);
    if (index !== -1) {
      all[index] = entry;
      await setData(KEYS.WORK_ENTRIES, all);
    }
  },

  async deleteWorkEntry(id: string): Promise<void> {
    const all = await getData<WorkEntry[]>(KEYS.WORK_ENTRIES, []);
    const filtered = all.filter((e) => e.id !== id);
    await setData(KEYS.WORK_ENTRIES, filtered);
  },

  async getOvertimeEntries(year: number, month: number): Promise<OvertimeEntry[]> {
    const all = await getData<OvertimeEntry[]>(KEYS.OVERTIME_ENTRIES, []);
    return all.filter((e) => {
      const [y, m] = e.date.split('/').map(Number);
      return y === year && m === month;
    });
  },

  async getAllOvertimeEntries(): Promise<OvertimeEntry[]> {
    return getData<OvertimeEntry[]>(KEYS.OVERTIME_ENTRIES, []);
  },

  async addOvertimeEntry(entry: Omit<OvertimeEntry, 'id' | 'createdAt'>): Promise<OvertimeEntry> {
    const all = await getData<OvertimeEntry[]>(KEYS.OVERTIME_ENTRIES, []);
    const newEntry: OvertimeEntry = {
      ...entry,
      id: generateId(),
      createdAt: Date.now(),
    };
    all.push(newEntry);
    await setData(KEYS.OVERTIME_ENTRIES, all);
    return newEntry;
  },

  async updateOvertimeEntry(entry: OvertimeEntry): Promise<void> {
    const all = await getData<OvertimeEntry[]>(KEYS.OVERTIME_ENTRIES, []);
    const index = all.findIndex((e) => e.id === entry.id);
    if (index !== -1) {
      all[index] = entry;
      await setData(KEYS.OVERTIME_ENTRIES, all);
    }
  },

  async deleteOvertimeEntry(id: string): Promise<void> {
    const all = await getData<OvertimeEntry[]>(KEYS.OVERTIME_ENTRIES, []);
    const filtered = all.filter((e) => e.id !== id);
    await setData(KEYS.OVERTIME_ENTRIES, filtered);
  },

  async getLeaveEntries(year: number, month: number): Promise<LeaveEntry[]> {
    const all = await getData<LeaveEntry[]>(KEYS.LEAVE_ENTRIES, []);
    return all.filter((e) => {
      const [y, m] = e.startDate.split('/').map(Number);
      return y === year && m === month;
    });
  },

  async getAllLeaveEntries(): Promise<LeaveEntry[]> {
    return getData<LeaveEntry[]>(KEYS.LEAVE_ENTRIES, []);
  },

  async addLeaveEntry(entry: Omit<LeaveEntry, 'id' | 'createdAt'>): Promise<LeaveEntry> {
    const all = await getData<LeaveEntry[]>(KEYS.LEAVE_ENTRIES, []);
    const newEntry: LeaveEntry = {
      ...entry,
      id: generateId(),
      createdAt: Date.now(),
    };
    all.push(newEntry);
    await setData(KEYS.LEAVE_ENTRIES, all);
    return newEntry;
  },

  async updateLeaveEntry(entry: LeaveEntry): Promise<void> {
    const all = await getData<LeaveEntry[]>(KEYS.LEAVE_ENTRIES, []);
    const index = all.findIndex((e) => e.id === entry.id);
    if (index !== -1) {
      all[index] = entry;
      await setData(KEYS.LEAVE_ENTRIES, all);
    }
  },

  async deleteLeaveEntry(id: string): Promise<void> {
    const all = await getData<LeaveEntry[]>(KEYS.LEAVE_ENTRIES, []);
    const filtered = all.filter((e) => e.id !== id);
    await setData(KEYS.LEAVE_ENTRIES, filtered);
  },

  async getMissionEntries(year: number, month: number): Promise<MissionEntry[]> {
    const all = await getData<MissionEntry[]>(KEYS.MISSION_ENTRIES, []);
    return all.filter((e) => {
      const [y, m] = e.startDate.split('/').map(Number);
      return y === year && m === month;
    });
  },

  async getAllMissionEntries(): Promise<MissionEntry[]> {
    return getData<MissionEntry[]>(KEYS.MISSION_ENTRIES, []);
  },

  async addMissionEntry(entry: Omit<MissionEntry, 'id' | 'createdAt'>): Promise<MissionEntry> {
    const all = await getData<MissionEntry[]>(KEYS.MISSION_ENTRIES, []);
    const newEntry: MissionEntry = {
      ...entry,
      id: generateId(),
      createdAt: Date.now(),
    };
    all.push(newEntry);
    await setData(KEYS.MISSION_ENTRIES, all);
    return newEntry;
  },

  async updateMissionEntry(entry: MissionEntry): Promise<void> {
    const all = await getData<MissionEntry[]>(KEYS.MISSION_ENTRIES, []);
    const index = all.findIndex((e) => e.id === entry.id);
    if (index !== -1) {
      all[index] = entry;
      await setData(KEYS.MISSION_ENTRIES, all);
    }
  },

  async deleteMissionEntry(id: string): Promise<void> {
    const all = await getData<MissionEntry[]>(KEYS.MISSION_ENTRIES, []);
    const filtered = all.filter((e) => e.id !== id);
    await setData(KEYS.MISSION_ENTRIES, filtered);
  },

  async getDeductionEntries(year: number, month: number): Promise<DeductionEntry[]> {
    const all = await getData<DeductionEntry[]>(KEYS.DEDUCTION_ENTRIES, []);
    return all.filter((e) => {
      const [y, m] = e.date.split('/').map(Number);
      return y === year && m === month;
    });
  },

  async getAllDeductionEntries(): Promise<DeductionEntry[]> {
    return getData<DeductionEntry[]>(KEYS.DEDUCTION_ENTRIES, []);
  },

  async addDeductionEntry(entry: Omit<DeductionEntry, 'id' | 'createdAt'>): Promise<DeductionEntry> {
    const all = await getData<DeductionEntry[]>(KEYS.DEDUCTION_ENTRIES, []);
    const newEntry: DeductionEntry = {
      ...entry,
      id: generateId(),
      createdAt: Date.now(),
    };
    all.push(newEntry);
    await setData(KEYS.DEDUCTION_ENTRIES, all);
    return newEntry;
  },

  async updateDeductionEntry(entry: DeductionEntry): Promise<void> {
    const all = await getData<DeductionEntry[]>(KEYS.DEDUCTION_ENTRIES, []);
    const index = all.findIndex((e) => e.id === entry.id);
    if (index !== -1) {
      all[index] = entry;
      await setData(KEYS.DEDUCTION_ENTRIES, all);
    }
  },

  async deleteDeductionEntry(id: string): Promise<void> {
    const all = await getData<DeductionEntry[]>(KEYS.DEDUCTION_ENTRIES, []);
    const filtered = all.filter((e) => e.id !== id);
    await setData(KEYS.DEDUCTION_ENTRIES, filtered);
  },

  async getSalaryIncreases(): Promise<SalaryIncrease[]> {
    return getData<SalaryIncrease[]>(KEYS.SALARY_INCREASES, []);
  },

  async addSalaryIncrease(increase: Omit<SalaryIncrease, 'id' | 'createdAt'>): Promise<SalaryIncrease> {
    const all = await getData<SalaryIncrease[]>(KEYS.SALARY_INCREASES, []);
    const newIncrease: SalaryIncrease = {
      ...increase,
      id: generateId(),
      createdAt: Date.now(),
    };
    all.push(newIncrease);
    await setData(KEYS.SALARY_INCREASES, all);
    return newIncrease;
  },

  async deleteSalaryIncrease(id: string): Promise<void> {
    const all = await getData<SalaryIncrease[]>(KEYS.SALARY_INCREASES, []);
    const filtered = all.filter((e) => e.id !== id);
    await setData(KEYS.SALARY_INCREASES, filtered);
  },

  async getPayslips(year: number, month: number): Promise<Payslip | undefined> {
    const all = await getData<Payslip[]>(KEYS.PAYSLIPS, []);
    return all.find((p) => p.year === year && p.month === month);
  },

  async getAllPayslips(): Promise<Payslip[]> {
    return getData<Payslip[]>(KEYS.PAYSLIPS, []);
  },

  async addPayslip(payslip: Omit<Payslip, 'id' | 'createdAt'>): Promise<Payslip> {
    const all = await getData<Payslip[]>(KEYS.PAYSLIPS, []);
    const existing = all.findIndex((p) => p.year === payslip.year && p.month === payslip.month);
    const newPayslip: Payslip = {
      ...payslip,
      id: existing !== -1 ? all[existing].id : generateId(),
      createdAt: Date.now(),
    };
    if (existing !== -1) {
      all[existing] = newPayslip;
    } else {
      all.push(newPayslip);
    }
    await setData(KEYS.PAYSLIPS, all);
    return newPayslip;
  },

  async deletePayslip(id: string): Promise<void> {
    const all = await getData<Payslip[]>(KEYS.PAYSLIPS, []);
    const filtered = all.filter((p) => p.id !== id);
    await setData(KEYS.PAYSLIPS, filtered);
  },

  async exportAllData(): Promise<string> {
    const data = {
      workEntries: await this.getAllWorkEntries(),
      overtimeEntries: await this.getAllOvertimeEntries(),
      leaveEntries: await this.getAllLeaveEntries(),
      missionEntries: await this.getAllMissionEntries(),
      deductionEntries: await this.getAllDeductionEntries(),
      settings: await this.getSettings(),
      salaryIncreases: await this.getSalaryIncreases(),
      payslips: await this.getAllPayslips(),
      exportedAt: Date.now(),
    };
    return JSON.stringify(data, null, 2);
  },

  async importAllData(jsonStr: string): Promise<void> {
    const data = JSON.parse(jsonStr);
    if (data.workEntries) await setData(KEYS.WORK_ENTRIES, data.workEntries);
    if (data.overtimeEntries) await setData(KEYS.OVERTIME_ENTRIES, data.overtimeEntries);
    if (data.leaveEntries) await setData(KEYS.LEAVE_ENTRIES, data.leaveEntries);
    if (data.missionEntries) await setData(KEYS.MISSION_ENTRIES, data.missionEntries);
    if (data.deductionEntries) await setData(KEYS.DEDUCTION_ENTRIES, data.deductionEntries);
    if (data.settings) await setData(KEYS.SETTINGS, data.settings);
    if (data.salaryIncreases) await setData(KEYS.SALARY_INCREASES, data.salaryIncreases);
    if (data.payslips) await setData(KEYS.PAYSLIPS, data.payslips);
  },

  async clearAllData(): Promise<void> {
    for (const key of Object.values(KEYS)) {
      await AsyncStorage.removeItem(key);
    }
  },
};

export function calculateOvertimeHours(startTime: string, endTime: string): number {
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  let startMinutes = startHour * 60 + startMin;
  let endMinutes = endHour * 60 + endMin;
  if (endMinutes < startMinutes) {
    endMinutes += 24 * 60;
  }
  return (endMinutes - startMinutes) / 60;
}

export function calculateWorkHours(entryTime: string, exitTime: string): number {
  return calculateOvertimeHours(entryTime, exitTime);
}
