import branchesData from '../data/branches.json';
import employeesData from '../data/employees.json';
import dealsData from '../data/deals.json';
import fraudFlagsData from '../data/fraud_flags.json';

const getStoredData = (key, defaultData) => {
  if (typeof window === 'undefined') return defaultData;
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(defaultData));
    return defaultData;
  }
  return JSON.parse(stored);
};

const saveData = (key, data) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

let branches = getStoredData('carverse_branches', branchesData);
let employees = getStoredData('carverse_employees', employeesData);

// Self-healing cache reset for employees
if (Array.isArray(employees) && !employees.some(e => e.username === 'arjun.pillai')) {
  employees = employeesData;
  saveData('carverse_employees', employees);
}

// Self-healing cache reset for branches — refresh if count is stale OR new branches are missing
if (Array.isArray(branches) && (
  branches.length < branchesData.length ||
  !branches.some(b => b.loc_code === 'INR') ||
  !branches.some(b => b.loc_code === 'HSR')
)) {
  branches = branchesData;
  saveData('carverse_branches', branches);
}

let deals = getStoredData('carverse_deals', dealsData);
let fraudFlags = getStoredData('carverse_fraud_flags', fraudFlagsData);

const normalizeItem = (item, type) => {
  if (!item) return item;
  const normalized = { ...item };
  if (type === 'Branch') {
    normalized.branch_code = item.loc_code;
  }
  return normalized;
};

const createMockEntity = (type, dataRef, saveKey) => {
  return {
    list: async () => {
      // Always read freshest localStorage for list too
      let currentData = dataRef;
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(saveKey);
        if (stored) currentData = JSON.parse(stored);
      }
      return currentData.map(item => normalizeItem(item, type));
    },
    filter: async (query) => {
      // Always read from localStorage so cache busts propagate immediately
      let currentData = dataRef;
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(saveKey);
        if (stored) currentData = JSON.parse(stored);
      }

      return currentData
        .filter(item => {
          return Object.entries(query).every(([k, v]) => {
            let targetKey = k;
            // Branch entity stores branch_code as loc_code in the JSON
            if (type === 'Branch' && k === 'branch_code') {
              targetKey = 'loc_code';
            }
            if (type === 'Deal' && k === 'loc_code' && !item.loc_code && item.branch_code) {
              targetKey = 'branch_code';
            }

            const itemVal = item[targetKey];
            if (typeof v === 'string') {
              return String(itemVal || '').toLowerCase() === v.toLowerCase();
            }
            return itemVal === v;
          });
        })
        .map(item => normalizeItem(item, type));
    },
    get: async (id) => {
      const item = dataRef.find(item => 
        item.id === id || 
        item.emp_id === id || 
        item.deal_key === id || 
        item.loc_code === id
      );
      return normalizeItem(item, type);
    },
    update: async (updates) => {
      const idx = dataRef.findIndex(item => 
        (updates.id && item.id === updates.id) || 
        (updates.emp_id && item.emp_id === updates.emp_id) ||
        (updates.deal_key && item.deal_key === updates.deal_key) ||
        (updates.loc_code && item.loc_code === updates.loc_code)
      );
      if (idx !== -1) {
        dataRef[idx] = { ...dataRef[idx], ...updates };
        saveData(saveKey, dataRef);
        return normalizeItem(dataRef[idx], type);
      }
      const fallbackIdx = dataRef.findIndex(item => 
        (updates.deal_key && item.deal_key === updates.deal_key) ||
        (updates.username && item.username === updates.username)
      );
      if (fallbackIdx !== -1) {
        dataRef[fallbackIdx] = { ...dataRef[fallbackIdx], ...updates };
        saveData(saveKey, dataRef);
        return normalizeItem(dataRef[fallbackIdx], type);
      }
      throw new Error("Record not found for update");
    },
    create: async (record) => {
      const newRecord = { id: Date.now().toString(), ...record };
      dataRef.push(newRecord);
      saveData(saveKey, dataRef);
      return normalizeItem(newRecord, type);
    }
  };
};

export const base44 = {
  entities: {
    Branch: createMockEntity('Branch', branches, 'carverse_branches'),
    Employee: createMockEntity('Employee', employees, 'carverse_employees'),
    Deal: createMockEntity('Deal', deals, 'carverse_deals'),
    RewardRedemption: createMockEntity('RewardRedemption', [], 'carverse_reward_redemptions'),
    Reward: {
      list: async () => [
        { id: '1', title: 'Official T-Shirt', cost: 100, level: 5 },
        { id: '2', title: 'CARVERSE Mug', cost: 200, level: 10 },
        { id: '3', title: 'Branded Jacket', cost: 400, level: 20 },
        { id: '4', title: 'Premium Service Voucher', cost: 800, level: 40 },
        { id: '5', title: 'Accessory Kit', cost: 1600, level: 80 },
        { id: '6', title: 'Trophy + Cash Bonus', cost: 3200, level: 160 }
      ],
      filter: async () => []
    }
  }
};
