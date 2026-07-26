/**
 * TypeScript Interfaces for KSP Crime Intelligence AI Assistant
 */

export interface User {
  id: string;
  username: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  role: 'Admin' | 'Officer' | 'Analyst';
  permissions?: string[];
  avatar?: string;
}

export interface FIR {
  ROWID?: string;
  id?: string;
  fir_id?: string;
  FIRNumber: string;
  fir_number?: string;
  PoliceStation: string;
  police_station?: string;
  District?: string;
  district?: string;
  CrimeType?: string;
  crime_type?: string;
  ComplainantName?: string;
  complainant_name?: string;
  InvestigatingOfficer?: string;
  investigating_officer?: string;
  Status: 'Investigating' | 'Solved' | 'Closed' | 'Pending Charge-sheet';
  status?: string;
  fir_date?: string;
}

export interface Criminal {
  ROWID?: string;
  id?: string;
  criminal_id: string;
  name: string;
  alias?: string;
  age?: number;
  gender?: string;
  district_name?: string;
  risk_level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  criminal_status: 'Active' | 'Absconding' | 'Arrested' | 'Under Surveillance';
  gang_name?: string;
}

export interface CrimeNetworkLink {
  Source: string;
  Target: string;
  Relationship: string;
  Type: string;
  Risk?: string;
  confidence_score?: number;
}

export interface AnalyticsData {
  totalCases: number;
  activeCases: number;
  solvedCases: number;
  crimeRate: number;
  hotspotDistrict: string;
  lastUpdated?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  question?: string;
  text: string;
  timestamp: string;
  sources?: string[];
  reasoningSteps?: string[];
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
  error?: string;
}
