const STORAGE_KEY = 'database';

const DEFAULT_DATA = {
  rooms: [
    { number: '101', floor: 1, type: 'Standard', status: 'Clean', checkstaff: 'Abhiram', notes: 'Ready for check-in', checklist: [true, true, true, true] },
    { number: '102', floor: 1, type: 'Standard', status: 'Dirty', checkstaff: 'Abhiram', notes: 'Guest checked out 10:00 AM', checklist: [false, false, false, false] },
    { number: '103', floor: 1, type: 'Deluxe', status: 'Occupied', checkstaff: 'Chong Chi Yee', notes: 'Do Not Disturb until 2 PM', checklist: [true, true, false, true] },
    { number: '104', floor: 1, type: 'Suite', status: 'Out-of-Order', checkstaff: 'Unassigned', notes: 'AC leaking water', checklist: [false, false, false, false] },
    { number: '201', floor: 2, type: 'Standard', status: 'Inspected', checkstaff: 'Chong Chi Yee', notes: 'VIP arrival at 3 PM', checklist: [true, true, true, true] },
    { number: '202', floor: 2, type: 'Deluxe', status: 'Dirty', checkstaff: 'Abhiram', notes: 'Needs deep carpet vacuum', checklist: [false, false, false, false] },
    { number: '203', floor: 2, type: 'Deluxe', status: 'Clean', checkstaff: 'Rohan', notes: 'Standard turndown done', checklist: [true, true, true, true] },
    { number: '204', floor: 2, type: 'Suite', status: 'Occupied', checkstaff: 'Rohan', notes: 'Extra towels requested', checklist: [true, true, true, false] }
  ],
  staff: [
    { id: 'S1', name: 'Abhiram', role: 'Senior Attendant', shift: 'Morning (07:00 - 15:00)', status: 'On Duty' },
    { id: 'S2', name: 'Chong Chi Yee', role: 'Bellboy', shift: 'Morning (07:00 - 15:00)', status: 'On Duty' },
    { id: 'S3', name: 'Rohan', role: 'Janitor', shift: 'Morning (07:00 - 15:00)', status: 'On Duty' },
  ],
  tasks: [
    { id: 'T1', room: '102', staff: 'Abhiram', priority: 'High', status: 'Pending', note: 'Checkout clean before 1 PM' },
    { id: 'T2', room: '202', staff: 'Chong Chi Yee', priority: 'Normal', status: 'Pending', note: 'Full linen change' },
    { id: 'T3', room: '101', staff: 'Rohan', priority: 'Normal', status: 'Completed', note: 'Morning refresh' }
  ],
  inventory: [
    { id: 'I1', name: 'Bath Towels', category: 'Linen', stock: 45, min: 30 },
    { id: 'I2', name: 'King Bed Sheets', category: 'Linen', stock: 14, min: 20 },
    { id: 'I3', name: 'Shampoo Bottles (50ml)', category: 'Toiletries', stock: 120, min: 50 },
    { id: 'I4', name: 'Multi-Surface Disinfectant (L)', category: 'Chemicals', stock: 6, min: 10 },
    { id: 'I5', name: 'Slippers (Pairs)', category: 'Amenities', stock: 35, min: 25 }
  ],
  maintenance: [
    { id: 'M1', room: '104', issue: 'AC unit leaking condensation onto carpet', severity: 'Urgent', status: 'Open', reportedAt: '25/11/2026 08:30:00 AM' },
    { id: 'M2', room: '201', issue: 'Bathroom vanity bulb flickering', severity: 'Low', status: 'Resolved', reportedAt: '25/11/2026 16:15:00 PM' }
  ],
  guestRequests: [
    { id: 'G1', room: '204', item: '2 Extra Bath Towels & Feather Pillow', priority: 'Normal', checkstaff: 'Abhiram', status: 'Pending', time: '10 mins ago' },
    { id: 'G2', room: '103', item: 'Baby Cot Setup', priority: 'Urgent', checkstaff: 'Abhiram', status: 'Pending', time: '4 mins ago' }
  ]
};

const Store = {
  get() {
    let data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      data = sessionStorage.getItem(STORAGE_KEY);
      if (data) localStorage.setItem(STORAGE_KEY, data);
    }
    if (!data) { // If no data exists, set with default data
      this.save(DEFAULT_DATA);
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
    try { // Attempt to intepret the data
      return JSON.parse(data);
    } catch { // If intepret fails, reset to default data
      this.save(DEFAULT_DATA);
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
  },

  save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  reset() {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    return this.get();
  }
};