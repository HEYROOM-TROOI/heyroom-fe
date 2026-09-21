export type RoomType = "single" | "double" | "dormitory" | "studio";

export type OccupancyStatus = "available" | "occupied" | "reserved" | "maintenance";

export interface Building {
  id: string;
  name: string;
  address: string;
  city: string;
  district: string;
  totalFloors: number;
  totalApartments: number;
  managerId?: string;
  description?: string;
  thumbnail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Apartment {
  id: string;
  buildingId: string;
  building?: Building;
  name: string;
  floor: number;
  totalRooms: number;
  status: OccupancyStatus;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  apartmentId: string;
  apartment?: Apartment;
  name: string;
  type: RoomType;
  capacity: number;
  currentOccupancy: number;
  status: OccupancyStatus;
  pricePerMonth: number;
  amenities?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Bed {
  id: string;
  roomId: string;
  room?: Room;
  name: string;
  status: OccupancyStatus;
  tenantId?: string;
  createdAt: string;
  updatedAt: string;
}
