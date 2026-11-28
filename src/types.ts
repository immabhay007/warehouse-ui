export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  location_code: string;
  created_at: string;
}

export interface LocationDto {
  code: string;
  row: number;
  col: string;
  is_transfer: boolean;
  pallet: Pallet | null;
}

export interface WarehouseResponse {
  locations: LocationDto[];
  grid: { rows: number; cols: string; transfer: string };
}

export interface ShuttleDto {
  id: number;
  identifier: string;
  status: string;
  battery_pct: number;
}

export interface DashboardResponse {
  current: { occupied: number; free: number; storage_total: number };
  history: { date: string; occupied: number; free: number }[];
  pallets: Pallet[];
  recent_operations: {
    type: "load" | "unload";
    pallet_number: string;
    item_name: string;
    quantity: number | null;
    location_code: string;
    created_at: string;
  }[];
}