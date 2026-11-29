import { Guest, TableConfig, BudgetItem, ExpenseItem, ScheduleEvent, Vendor, Task, PhotoShot, GiftItem, Song, MenuItem, GuestbookEntry, AgeCategory, RSVPStatus, KanbanStage, ThankYouStatus } from './types';
import { parseDateOrSerial, parseTimeOrSerial } from '@/lib/currency';

export function parseThankYouStatus(raw: unknown): ThankYouStatus {
  if (typeof raw === 'boolean') {
    return raw ? 'Sent' : 'Not Started';
  }
  const normalized = String(raw || '').trim().toLowerCase();
  if (!normalized || normalized === 'false' || normalized === 'no' || normalized === '0' || normalized === 'not started' || normalized === 'pending') {
    return 'Not Started';
  }
  if (normalized === 'drafted' || normalized === 'draft') {
    return 'Drafted';
  }
  if (normalized === 'written' || normalized === 'ready') {
    return 'Written';
  }
  if (normalized === 'delivered' || normalized === 'hand delivered' || normalized === 'hand-delivered' || normalized === 'hand_delivered' || normalized === 'in person') {
    return 'Delivered';
  }
  if (normalized === 'sent' || normalized === 'mailed' || normalized === 'true' || normalized === 'yes' || normalized === '1') {
    return 'Sent';
  }
  return 'Not Started';
}

export function isThankYouCompleted(status?: ThankYouStatus | boolean): boolean {
  if (typeof status === 'boolean') return status;
  return status === 'Sent' || status === 'Delivered';
}

// Dictionaries mapping human-readable sheet headers to camelCase properties
export const GUEST_HEADERS: Record<string, keyof Guest> = {
  'Guest ID': 'guestId',
  'First Name': 'firstName',
  'Last Name': 'lastName',
  'Party Group': 'partyGroup',
  'Age Category': 'ageCategory',
  'RSVP Status': 'rsvpStatus',
  'Dietary Restrictions': 'dietaryRestrictions',
  'Meal Choice': 'mealChoice',
  'Table Assignment': 'tableAssignment',
  'Reception Table': 'tableAssignment',
  'Ceremony Seating': 'ceremonySeating',
  'Ceremony Row': 'ceremonySeating',
  'Ceremony Side': 'ceremonySeating',
  'Seat Number': 'seatNumber',
  'Seat': 'seatNumber',
  'Has Plus One': 'hasPlusOne',
  'Plus One Name': 'plusOneName',
  'Email': 'emailAddress',
  'Email Address': 'emailAddress',
  'Phone Number': 'phoneNumber',
  'Phone': 'phoneNumber',
  'Mailing Address': 'mailingAddress',
  'Thanked': 'thankYouStatus',
  'Thank You Status': 'thankYouStatus',
  'Notes': 'notes',
};

export const BUDGET_HEADERS: Record<string, keyof BudgetItem> = {
  // Category / Item ID
  'Category ID': 'itemId',
  'Item ID': 'itemId',
  'ID': 'itemId',
  // Category
  'Category': 'category',
  'Budget Category': 'category',
  // Target Budget (replaces Estimated Cost)
  'Target Budget': 'estimatedCost',
  'Budget Allocation': 'estimatedCost',
  'Budget Cap': 'estimatedCost',
  'Estimated Cost': 'estimatedCost',
  // Total Spent (replaces Actual Cost)
  'Total Spent': 'actualCost',
  'Spent': 'actualCost',
  'Actual Cost': 'actualCost',
  // Remaining (replaces Amount Paid)
  'Remaining': 'amountPaid',
  'Remaining Balance': 'amountPaid',
  'Remaining Cushion': 'amountPaid',
  'Amount Paid': 'amountPaid',
  // Notes
  'Notes': 'notes',
  'Notes / Details': 'notes',
  // Legacy fields
  'Vendor Name': 'vendorName',
  'Vendor': 'vendorName',
  'Due Date': 'dueDate',
  'Payment Status': 'paymentStatus',
};

export const EXPENSE_HEADERS: Record<string, keyof ExpenseItem> = {
  'Item ID': 'itemId',
  'Expense ID': 'itemId',
  'Description': 'description',
  'Item Name': 'description',
  'Item Description': 'description',
  'Category': 'category',
  'Amount': 'amount',
  'Actual Cost': 'actualCost',
  'Amount Paid': 'amountPaid',
  'Purchase Date': 'purchaseDate',
  'Date': 'purchaseDate',
  'Notes': 'notes',
  'Paid By': 'paidBy',
  'Paid by': 'paidBy',
  'Payer': 'paidBy',
  'Contributed By': 'paidBy',
};

export const SCHEDULE_HEADERS: Record<string, keyof ScheduleEvent> = {
  'Start Time': 'startTime',
  'End Time': 'endTime',
  'Event Moment': 'eventMoment',
  'Location': 'location',
  'Responsibility / Vendors': 'responsibility',
  'Responsibility': 'responsibility',
  'Notes / Details': 'notes',
  'Notes': 'notes',
  'Is After Midnight': 'isAfterMidnight',
  'After Midnight': 'isAfterMidnight',
};

export const VENDOR_HEADERS: Record<string, keyof Vendor> = {
  'Vendor ID': 'vendorId',
  'Vendor Name': 'vendorName',
  'Category': 'category',
  'Contact Name': 'contactName',
  'Email Address': 'emailAddress',
  'Email': 'emailAddress',
  'Phone Number': 'phoneNumber',
  'Phone': 'phoneNumber',
  'Total Contract Value': 'totalContractValue',
  'Deposit Paid': 'depositPaid',
  'Balance Owing': 'balanceOwing',
  'Payment Due': 'paymentDueDate',
  'Payment Due Date': 'paymentDueDate',
  'Contract Link': 'contractLink',
  'Staff Meals Required': 'staffMealsRequired',
};

export const TASK_HEADERS: Record<string, keyof Task> = {
  'Task ID': 'taskId',
  'Task Name': 'taskName',
  'Status': 'kanbanStage',
  'Kanban Stage': 'kanbanStage',
  'Stage': 'kanbanStage',
  'Category': 'category',
  'Priority': 'priority',
  'Assigned To': 'assignedTo',
  'Due Date': 'dueDate',
  'Notes / Links': 'notes',
  'Notes': 'notes',
};

// Generic mapping utilities
export function parseCleanNumber(val: any): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  const str = String(val).trim();
  if (!str) return 0;
  // Remove currency symbols, commas, and formatting spaces, keeping digits, periods, and minus
  const cleaned = str.replace(/[^0-9.-]+/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

export function mapRowToObject<T>(headers: string[], row: any[], mappingDict: Record<string, keyof T>): T {
  const result = {} as any;
  
  const normalizedDict: Record<string, keyof T> = {};
  for (const [k, v] of Object.entries(mappingDict)) {
    normalizedDict[k.trim().toLowerCase()] = v;
  }

  headers.forEach((header, index) => {
    if (!header) return;
    const cleanHeader = String(header).trim().toLowerCase();
    const propKey = mappingDict[header] || normalizedDict[cleanHeader];
    if (propKey) {
      const rawValue = row[index] !== undefined ? row[index] : '';
      result[propKey] = rawValue;
    }
  });

  return result as T;
}

export function mapObjectToRow<T>(headers: string[], obj: T, mappingDict: Record<string, keyof T>): any[] {
  const reverseDict: Record<string, string> = {};
  Object.entries(mappingDict).forEach(([header, prop]) => {
    reverseDict[prop as string] = header;
  });

  return headers.map(header => {
    const propKey = mappingDict[header];
    if (propKey) {
      const val = obj[propKey];
      return val !== undefined ? val : '';
    }
    return '';
  });
}

// Concrete Mappers with proper type coercion
export const guestMapper = {
  fromRow(headers: string[], row: any[]): Guest {
    const obj = mapRowToObject<Guest>(headers, row, GUEST_HEADERS);
    // Enforce default string values
    const ageCategory = (obj.ageCategory || 'Adult') as AgeCategory;
    const rawRsvp = String(obj.rsvpStatus || '').trim().toLowerCase();
    let rsvpStatus: RSVPStatus = 'No Response';
    if (rawRsvp === 'attending') {
      rsvpStatus = 'Attending';
    } else if (rawRsvp === 'declined') {
      rsvpStatus = 'Declined';
    } else if (rawRsvp === 'pending' || rawRsvp === 'no response') {
      rsvpStatus = 'Pending';
    }
    const thankYouStatus = parseThankYouStatus(obj.thankYouStatus ?? obj.thankedSent);
    const rawPlusOne = String(obj.hasPlusOne || '').toLowerCase();
    return {
      guestId: String(obj.guestId || ''),
      firstName: String(obj.firstName || ''),
      lastName: String(obj.lastName || ''),
      partyGroup: String(obj.partyGroup || ''),
      ageCategory,
      rsvpStatus,
      dietaryRestrictions: String(obj.dietaryRestrictions || ''),
      mealChoice: String(obj.mealChoice || ''),
      tableAssignment: String(obj.tableAssignment || ''),
      ceremonySeating: String(obj.ceremonySeating || ''),
      emailAddress: String(obj.emailAddress || ''),
      phoneNumber: String(obj.phoneNumber || ''),
      mailingAddress: String(obj.mailingAddress || ''),
      seatNumber: (obj.seatNumber !== undefined && obj.seatNumber !== null && String(obj.seatNumber).trim() !== '' && !isNaN(Number(obj.seatNumber))) ? Number(obj.seatNumber) : undefined,
      hasPlusOne: rawPlusOne === 'true' || rawPlusOne === 'yes' || rawPlusOne === '1',
      plusOneName: String(obj.plusOneName || ''),
      thankedSent: isThankYouCompleted(thankYouStatus),
      thankYouStatus,
      notes: String(obj.notes || ''),
    };
  },
  toRow(headers: string[], guest: Guest): any[] {
    const resolvedStatus: ThankYouStatus = guest.thankYouStatus
      ? parseThankYouStatus(guest.thankYouStatus)
      : (guest.thankedSent ? 'Sent' : 'Not Started');
    return mapObjectToRow(headers, {
      ...guest,
      thankYouStatus: resolvedStatus,
    }, GUEST_HEADERS);
  }
};

export const budgetMapper = {
  fromRow(headers: string[], row: any[]): BudgetItem {
    const obj = mapRowToObject<BudgetItem>(headers, row, BUDGET_HEADERS);
    return {
      itemId: String(obj.itemId || ''),
      category: String(obj.category || ''),
      vendorName: String(obj.vendorName || ''),
      estimatedCost: parseCleanNumber(obj.estimatedCost),
      actualCost: parseCleanNumber(obj.actualCost),
      amountPaid: parseCleanNumber(obj.amountPaid),
      dueDate: parseDateOrSerial(obj.dueDate),
      paymentStatus: String(obj.paymentStatus || ''),
      notes: String(obj.notes || ''),
    };
  },
  toRow(headers: string[], item: BudgetItem, rowIndex?: number): any[] {
    return headers.map(header => {
      const trimmed = header.trim();
      if (trimmed === 'Category ID' || trimmed === 'Item ID' || trimmed === 'ID') {
        return item.itemId || '';
      }
      if (trimmed === 'Category' || trimmed === 'Budget Category') {
        return item.category || '';
      }
      if (trimmed === 'Target Budget' || trimmed === 'Budget Allocation' || trimmed === 'Estimated Cost') {
        return item.estimatedCost !== undefined ? Number(item.estimatedCost) : 0;
      }
      if (trimmed === 'Total Spent' || trimmed === 'Spent') {
        if (rowIndex && rowIndex >= 2) {
          return `=IF(ISBLANK(B${rowIndex}), "", SUMIF(EXPENSES!C:C, B${rowIndex}, EXPENSES!D:D))`;
        }
        return item.actualCost !== undefined ? Number(item.actualCost) : 0;
      }
      if (trimmed === 'Remaining' || trimmed === 'Remaining Balance') {
        if (rowIndex && rowIndex >= 2) {
          return `=IF(ISBLANK(B${rowIndex}), "", C${rowIndex} - D${rowIndex})`;
        }
        return (Number(item.estimatedCost) || 0) - (Number(item.actualCost) || 0);
      }
      if (trimmed === 'Notes' || trimmed === 'Notes / Details') {
        return item.notes || '';
      }
      // Fallback for legacy headers
      const propKey = BUDGET_HEADERS[header];
      if (propKey) {
        const val = item[propKey];
        return val !== undefined ? val : '';
      }
      return '';
    });
  }
};

export const expenseMapper = {
  fromRow(headers: string[], row: any[]): ExpenseItem {
    const obj = mapRowToObject<ExpenseItem>(headers, row, EXPENSE_HEADERS);
    const parsedAmount = parseCleanNumber(obj.amount) || parseCleanNumber(obj.actualCost) || parseCleanNumber(obj.amountPaid) || 0;
    return {
      itemId: String(obj.itemId || ''),
      description: String(obj.description || ''),
      category: String(obj.category || ''),
      amount: parsedAmount,
      actualCost: parsedAmount,
      amountPaid: parsedAmount,
      purchaseDate: parseDateOrSerial(obj.purchaseDate),
      notes: String(obj.notes || ''),
      paidBy: String(obj.paidBy || '').trim(),
    };
  },
  toRow(headers: string[], item: ExpenseItem): any[] {
    const amt = item.amount ?? item.actualCost ?? item.amountPaid ?? 0;
    const normalizedItem: ExpenseItem = {
      ...item,
      amount: amt,
      actualCost: amt,
      amountPaid: amt,
      purchaseDate: parseDateOrSerial(item.purchaseDate),
      paidBy: item.paidBy ? String(item.paidBy).trim() : '',
    };
    return mapObjectToRow(headers, normalizedItem, EXPENSE_HEADERS);
  }
};

export const scheduleMapper = {
  fromRow(headers: string[], row: any[]): ScheduleEvent {
    const obj = mapRowToObject<ScheduleEvent>(headers, row, SCHEDULE_HEADERS);
    const rawMidnight = String(obj.isAfterMidnight || '').toLowerCase();
    return {
      startTime: parseTimeOrSerial(obj.startTime),
      endTime: parseTimeOrSerial(obj.endTime),
      eventMoment: String(obj.eventMoment || ''),
      location: String(obj.location || ''),
      responsibility: String(obj.responsibility || ''),
      notes: String(obj.notes || ''),
      isAfterMidnight: rawMidnight === 'true' || rawMidnight === 'yes' || rawMidnight === '1',
    };
  },
  toRow(headers: string[], event: ScheduleEvent): any[] {
    const normalizedEvent: ScheduleEvent = {
      ...event,
      startTime: parseTimeOrSerial(event.startTime),
      endTime: parseTimeOrSerial(event.endTime),
    };
    return mapObjectToRow(headers, normalizedEvent, SCHEDULE_HEADERS);
  }
};

export const vendorMapper = {
  fromRow(headers: string[], row: any[]): Vendor {
    const obj = mapRowToObject<Vendor>(headers, row, VENDOR_HEADERS);
    const rawId = String(obj.vendorId || '').trim();
    const vendorName = String(obj.vendorName || '').trim();
    const vendorId = rawId !== '' ? rawId : (vendorName ? `V_${vendorName.toUpperCase().replace(/[^A-Z0-9]/g, '_')}` : '');
    return {
      vendorId,
      vendorName,
      category: String(obj.category || ''),
      contactName: String(obj.contactName || ''),
      emailAddress: String(obj.emailAddress || ''),
      phoneNumber: String(obj.phoneNumber || ''),
      totalContractValue: parseCleanNumber(obj.totalContractValue),
      depositPaid: parseCleanNumber(obj.depositPaid),
      balanceOwing: parseCleanNumber(obj.balanceOwing),
      paymentDueDate: parseDateOrSerial(obj.paymentDueDate),
      contractLink: String(obj.contractLink || ''),
      staffMealsRequired: String(obj.staffMealsRequired || 'No'),
    };
  },
  toRow(headers: string[], vendor: Vendor): any[] {
    const normalizedVendor: Vendor = {
      ...vendor,
      paymentDueDate: parseDateOrSerial(vendor.paymentDueDate),
    };
    return mapObjectToRow(headers, normalizedVendor, VENDOR_HEADERS);
  }
};

export const taskMapper = {
  fromRow(headers: string[], row: any[]): Task {
    const obj = mapRowToObject<Task>(headers, row, TASK_HEADERS);
    const kanbanStage = (obj.kanbanStage || 'To Do') as KanbanStage;
    return {
      taskId: String(obj.taskId || ''),
      taskName: String(obj.taskName || ''),
      kanbanStage,
      category: String(obj.category || ''),
      priority: String(obj.priority || 'Medium'),
      assignedTo: String(obj.assignedTo || ''),
      dueDate: parseDateOrSerial(obj.dueDate),
      notes: String(obj.notes || ''),
    };
  },
  toRow(headers: string[], task: Task): any[] {
    const normalizedTask: Task = {
      ...task,
      dueDate: parseDateOrSerial(task.dueDate),
    };
    return mapObjectToRow(headers, task, TASK_HEADERS);
  }
};

export const PHOTO_HEADERS: Record<string, keyof PhotoShot> = {
  'Shot ID': 'shotId',
  'Shot Order': 'shotId',
  'Description': 'description',
  'Description or People': 'description',
  'Location': 'location',
  'Shot Time': 'shotTime',
  'Included People': 'people',
  'Status': 'status',
  'Priority': 'priority',
  'Notes': 'notes',
};

export const PHOTO_PRIORITY_TO_SHEET: Record<string, string> = {
  'Must Have': 'High',
  'Nice To Have': 'Medium',
  'Optional': 'Low',
  'High': 'High',
  'Medium': 'Medium',
  'Low': 'Low',
};

export const PHOTO_PRIORITY_FROM_SHEET: Record<string, 'Must Have' | 'Nice To Have' | 'Optional'> = {
  'High': 'Must Have',
  'Medium': 'Nice To Have',
  'Low': 'Optional',
  'Must Have': 'Must Have',
  'Nice To Have': 'Nice To Have',
  'Optional': 'Optional',
};

export const photoMapper = {
  fromRow(headers: string[], row: any[]): PhotoShot {
    const obj = mapRowToObject<PhotoShot>(headers, row, PHOTO_HEADERS);
    const rawPri = String(obj.priority || '').trim();
    let priority: 'Must Have' | 'Nice To Have' | 'Optional' = 'Must Have';

    if (PHOTO_PRIORITY_FROM_SHEET[rawPri]) {
      priority = PHOTO_PRIORITY_FROM_SHEET[rawPri];
    } else if (rawPri.toLowerCase().includes('high') || rawPri.toLowerCase().includes('must')) {
      priority = 'Must Have';
    } else if (rawPri.toLowerCase().includes('low') || rawPri.toLowerCase().includes('opt')) {
      priority = 'Optional';
    } else if (rawPri.toLowerCase().includes('med') || rawPri.toLowerCase().includes('nice')) {
      priority = 'Nice To Have';
    }

    return {
      shotId: String(obj.shotId || ''),
      description: String(obj.description || ''),
      location: String(obj.location || ''),
      shotTime: parseTimeOrSerial(obj.shotTime),
      people: String(obj.people || ''),
      status: (obj.status || 'Pending') as any,
      priority,
      notes: String(obj.notes || ''),
    };
  },
  toRow(headers: string[], photo: PhotoShot): any[] {
    const rawPri = String(photo.priority || 'Must Have').trim();
    const sheetPriority = PHOTO_PRIORITY_TO_SHEET[rawPri] || 'High';
    const formattedPhoto = {
      ...photo,
      priority: sheetPriority,
    };
    return mapObjectToRow(headers, formattedPhoto as any, PHOTO_HEADERS);
  }
};

export const GIFT_HEADERS: Record<string, keyof GiftItem> = {
  'Item ID': 'giftId',
  'Gift ID': 'giftId',
  'Gift Description': 'description',
  'Gift Description / Name': 'description',
  'Guest / Party Name': 'giverName',
  'Giver / From': 'giverName',
  'Gift Type': 'category',
  'Category / Store': 'category',
  'Amount': 'amount',
  'Estimated Value / Cash Amount': 'amount',
  'Thank You Sent': 'thankYouStatus',
  'Thank You Status': 'thankYouStatus',
  'Received Date': 'notes',
  'Notes': 'notes',
};

export const giftMapper = {
  fromRow(headers: string[], row: any[]): GiftItem {
    const obj = mapRowToObject<GiftItem>(headers, row, GIFT_HEADERS);
    const thankYouStatus = parseThankYouStatus(obj.thankYouStatus ?? obj.thankYouSent);

    let description = obj.description !== undefined && obj.description !== null ? String(obj.description).trim() : '';
    const parsedAmount = parseCleanNumber(obj.amount);

    // If Google Sheets auto-coerced a currency description (e.g. "$200") into a raw numeric value,
    // or if the description was stored as a bare number matching the gift's amount or a cash fund:
    if (typeof obj.description === 'number' && !isNaN(obj.description)) {
      description = `$${obj.description}`;
    } else if (/^\d+(\.\d+)?$/.test(description) && (parsedAmount === Number(description) || (obj.category && String(obj.category).toLowerCase().includes('cash')))) {
      description = `$${description}`;
    } else if (description.startsWith("'")) {
      description = description.substring(1);
    }

    return {
      giftId: String(obj.giftId || ''),
      description,
      giverName: String(obj.giverName || ''),
      category: String(obj.category || ''),
      amount: parsedAmount,
      thankYouSent: isThankYouCompleted(thankYouStatus),
      thankYouStatus,
      notes: String(obj.notes || ''),
    };
  },
  toRow(headers: string[], gift: GiftItem): any[] {
    const rawDesc = String(gift.description || '');
    // Ensure currency strings like "$200" are escaped with single quote so Google Sheets USER_ENTERED stores them as text
    const cleanDesc = (/^\s*[$€£¥]\s*\d/.test(rawDesc) && !rawDesc.startsWith("'"))
      ? `'${rawDesc}`
      : rawDesc;
    const resolvedStatus: ThankYouStatus = gift.thankYouStatus
      ? parseThankYouStatus(gift.thankYouStatus)
      : (gift.thankYouSent ? 'Sent' : 'Not Started');

    return mapObjectToRow(headers, {
      ...gift,
      description: cleanDesc,
      thankYouStatus: resolvedStatus,
    }, GIFT_HEADERS);
  }
};

export const MUSIC_HEADERS: Record<string, keyof Song> = {
  'Song ID': 'songId',
  'Song Title': 'title',
  'Artist': 'artist',
  'Occasion': 'listType',
  'Play Status': 'playStatus',
  'Requested By': 'requestedBy',
  'Notes': 'notes',
  'Approval Status': 'approvalStatus',
  'Link': 'link',
};

export const musicMapper = {
  fromRow(headers: string[], row: any[]): Song {
    const obj = mapRowToObject<Song>(headers, row, MUSIC_HEADERS);
    return {
      songId: String(obj.songId || ''),
      title: String(obj.title || ''),
      artist: String(obj.artist || ''),
      listType: (obj.listType || 'Reception') as any,
      playStatus: (obj.playStatus || 'Must Play') as any,
      requestedBy: String(obj.requestedBy || ''),
      notes: String(obj.notes || ''),
      approvalStatus: (obj.approvalStatus || 'Approved') as any,
      link: String(obj.link || ''),
    };
  },
  toRow(headers: string[], song: Song): any[] {
    return mapObjectToRow(headers, song, MUSIC_HEADERS);
  }
};

export const CATERING_HEADERS: Record<string, keyof MenuItem> = {
  'Item ID': 'id',
  'Course Category': 'category',
  'Category': 'category',
  'Course': 'category',
  'Item Name': 'name',
  'Name': 'name',
  'Description': 'description',
  'Is Guest Choice': 'isGuestChoice',
  'Guest Choice': 'isGuestChoice',
  'Vegetarian': 'isVegetarian',
  'Vegan': 'isVegan',
  'Gluten-Free': 'isGlutenFree',
  'Gluten Free': 'isGlutenFree',
  'Nut-Free': 'isNutFree',
  'Nut Free': 'isNutFree',
};

export const cateringMapper = {
  fromRow(headers: string[], row: any[]): MenuItem {
    const obj = mapRowToObject<MenuItem>(headers, row, CATERING_HEADERS);
    const toBool = (val: any, defaultVal = false): boolean => {
      if (typeof val === 'boolean') return val;
      const s = String(val || '').trim().toLowerCase();
      if (s === 'true' || s === 'yes' || s === 'y' || s === '1') return true;
      if (s === 'false' || s === 'no' || s === 'n' || s === '0') return false;
      return defaultVal;
    };

    let cat = String(obj.category || 'entree').trim().toLowerCase();
    if (cat.includes('entree') || cat.includes('main')) cat = 'entree';
    else if (cat.includes('appetizer') || cat.includes('starter')) cat = 'appetizer';
    else if (cat.includes('dessert') || cat.includes('sweet') || cat.includes('cake')) cat = 'dessert';
    else if (cat.includes('late') || cat.includes('snack')) cat = 'late night snack';
    else if (cat.includes('beverage') || cat.includes('drink')) cat = 'beverage';

    const rawId = String(obj.id || '').trim();
    return {
      id: rawId,
      category: cat,
      name: String(obj.name || ''),
      description: String(obj.description || ''),
      isGuestChoice: toBool(obj.isGuestChoice, true),
      isVegetarian: toBool(obj.isVegetarian, false),
      isVegan: toBool(obj.isVegan, false),
      isGlutenFree: toBool(obj.isGlutenFree, false),
      isNutFree: toBool(obj.isNutFree, false),
    };
  },
  toRow(headers: string[], item: MenuItem): any[] {
    // Format category nicely (e.g. 'Entree', 'Appetizer', 'Dessert')
    const displayCategory = item.category ? item.category.charAt(0).toUpperCase() + item.category.slice(1) : 'Entree';
    const formattedItem = {
      ...item,
      category: displayCategory,
      isGuestChoice: item.isGuestChoice !== false ? 'TRUE' : 'FALSE',
      isVegetarian: item.isVegetarian ? 'TRUE' : 'FALSE',
      isVegan: item.isVegan ? 'TRUE' : 'FALSE',
      isGlutenFree: item.isGlutenFree ? 'TRUE' : 'FALSE',
      isNutFree: item.isNutFree ? 'TRUE' : 'FALSE',
    };
    return mapObjectToRow(headers, formattedItem as any, CATERING_HEADERS);
  }
};

export const TABLES_HEADERS: Record<string, keyof TableConfig> = {
  'Table ID': 'tableId',
  'ID': 'tableId',
  'Table Name': 'tableName',
  'Name': 'tableName',
  'Table Shape': 'shape',
  'Shape': 'shape',
  'Max Seats': 'capacity',
  'Capacity': 'capacity',
  'Seats': 'capacity',
  'Include End Seats': 'includeEndSeats',
  'Single Side Seating': 'singleSideSeating',
};

export const tableMapper = {
  fromRow(headers: string[], row: any[]): TableConfig {
    const obj = mapRowToObject<TableConfig>(headers, row, TABLES_HEADERS);
    const toBool = (val: any, defaultVal = false): boolean => {
      if (typeof val === 'boolean') return val;
      const s = String(val || '').trim().toLowerCase();
      if (s === 'true' || s === 'yes' || s === 'y' || s === '1') return true;
      if (s === 'false' || s === 'no' || s === 'n' || s === '0') return false;
      return defaultVal;
    };

    let shapeStr = String(obj.shape || 'circle').trim().toLowerCase();
    let shape: 'circle' | 'rectangle' | 'square' = 'circle';
    if (shapeStr.includes('rect') || shapeStr.includes('sweetheart') || shapeStr.includes('head') || shapeStr.includes('oval')) {
      shape = 'rectangle';
    } else if (shapeStr.includes('square')) {
      shape = 'square';
    }

    const capacity = parseInt(String(obj.capacity || '8'), 10) || 8;

    return {
      tableId: String(obj.tableId || '').trim(),
      tableName: String(obj.tableName || '').trim(),
      shape,
      capacity,
      includeEndSeats: toBool(obj.includeEndSeats, false),
      singleSideSeating: toBool(obj.singleSideSeating, false),
    };
  },
  toRow(headers: string[], item: TableConfig): any[] {
    let shapeDisplay = 'Circle';
    if (item.shape === 'rectangle') shapeDisplay = 'Rectangle';
    else if (item.shape === 'square') shapeDisplay = 'Square';

    const formattedItem = {
      ...item,
      shape: shapeDisplay,
      capacity: item.capacity,
      includeEndSeats: item.includeEndSeats ? 'TRUE' : 'FALSE',
      singleSideSeating: item.singleSideSeating ? 'TRUE' : 'FALSE',
    };
    return mapObjectToRow(headers, formattedItem as any, TABLES_HEADERS);
  }
};

export const GUESTBOOK_HEADERS: Record<string, keyof GuestbookEntry> = {
  'Entry ID': 'entryId',
  'ID': 'entryId',
  'Date & Time': 'submittedAt',
  'Date': 'submittedAt',
  'Timestamp': 'submittedAt',
  'Time': 'submittedAt',
  'Guest Name': 'guestName',
  'Uploader Name': 'guestName',
  'Name': 'guestName',
  'Message / Wishes': 'message',
  'Message': 'message',
  'Caption': 'message',
  'Notes': 'message',
  'Photo Count': 'photoCount',
  'Photos': 'photoCount',
  'File Count': 'photoCount',
  'Photo Links': 'photoLinks',
  'Links': 'photoLinks',
  'Drive Folder': 'driveFolder',
  'Folder': 'driveFolder',
};

export const guestbookMapper = {
  fromRow(headers: string[], row: any[]): GuestbookEntry {
    const obj = mapRowToObject<GuestbookEntry>(headers, row, GUESTBOOK_HEADERS);
    const photoCount = parseInt(String(obj.photoCount || '0'), 10) || 0;
    // Normalize submittedAt if it is an Excel/Google Sheets serial date number
    let submittedAt = String(obj.submittedAt || '').trim();
    const num = Number(submittedAt);
    if (!isNaN(num) && num >= 1000 && num <= 100000) {
      try {
        const d = new Date(Math.round((num - 25569) * 86400 * 1000));
        if (!isNaN(d.getTime())) {
          submittedAt = d.toISOString();
        }
      } catch {
        // retain original string
      }
    }

    return {
      entryId: String(obj.entryId || '').trim(),
      submittedAt,
      guestName: String(obj.guestName || 'Anonymous Guest').trim(),
      message: String(obj.message || '').trim(),
      photoCount,
      photoLinks: String(obj.photoLinks || '').trim(),
      driveFolder: String(obj.driveFolder || '').trim(),
    };
  },
  fromRows(rows: any[][]): GuestbookEntry[] {
    if (!rows || rows.length < 2) return [];
    const headers = rows[0].map(h => String(h || '').trim());
    return rows.slice(1)
      .map(row => guestbookMapper.fromRow(headers, row))
      .filter(entry => entry.entryId || (entry.guestName && entry.guestName !== 'Anonymous Guest') || entry.message || entry.photoCount > 0);
  },
  toRow(headers: string[], item: GuestbookEntry): any[] {
    return mapObjectToRow(headers, item, GUESTBOOK_HEADERS);
  },
  toRows(headers: string[], items: GuestbookEntry[]): any[][] {
    return [headers, ...items.map(item => guestbookMapper.toRow(headers, item))];
  }
};

