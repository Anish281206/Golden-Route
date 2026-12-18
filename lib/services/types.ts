export type RequestSeverity = "critical" | "high" | "moderate";
export type RequestStatus = "pending" | "accepted" | "declined";
export type EmergencyType =
  | "Heart attack"
  | "Stroke"
  | "Road accident"
  | "Trauma"
  | "Burns"
  | "Other";

export interface PatientRequest {
  id: string;
  age: number;
  emergencyType: EmergencyType;
  severity: RequestSeverity;
  receivedAt: string;
  status: RequestStatus;
}

export type AvailabilityCategory = "Doctors" | "Machines" | "Wards & beds";

export interface AvailabilityItem {
  id: string;
  category: AvailabilityCategory;
  name: string;
  available: boolean;
  count?: number;
}

export interface HospitalProfile {
  hospitalName: string;
  hospitalAddress: string;
  hospitalPhone: string;
}
