export interface BillItem {
  name: string;
  qty: number;
  total: number;
}

export interface BillData {
  customerName: string;
  shopName: string;
  date: string;
  items: BillItem[];
  grandTotal: number;
}

export interface HistoryItem {
  id: string;
  customerName: string;
  date: string;
  grandTotal: number;
}
