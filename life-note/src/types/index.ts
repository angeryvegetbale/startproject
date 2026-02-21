export interface Expense {
  id: string;
  amount: number;
  category: string;
  description?: string;
  recordDate: string;  // yyyy-MM-dd
  createdAt?: string;
}

export interface Plan {
  id: string;
  title: string;
  details?: string;
  status: 'PENDING' | 'COMPLETED';
  dueDate?: string;     // ISO String or LocalDateTime string
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  createdAt?: string;
  updatedAt?: string;
}
