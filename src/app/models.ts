export interface AuthResponse {
  token: string;
  email: string;
  userId: string;
  fullName: string;
  expiry: string;
}

export interface LoginRequest { email: string; password: string; }


export interface RegisterRequest { email: string; password: string; fullName: string; }

export interface CardResponse {
  id: number;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  ownerCollege?: string;
  ownerPhone?: string;
  ownerLinkedIn?: string;
  ownerGitHub?: string;
  title: string;
  description: string;
  cardType: string;
  peopleNeeded: number;
  status: string;
  collegeFilter?: string;
  skillTags: string[];
  pingCount: number;
  createdAt: string;
}

export interface CreateCardRequest {
  title: string;
  description: string;
  cardType: string;
  peopleNeeded: number;
  collegeFilter?: string;
  skillTags: string[];
}

export interface UpdateCardRequest {
  title: string;
  description: string;
  cardType: string;
  peopleNeeded: number;
  collegeFilter?: string;
  status: string;
  skillTags: string[];
}

export interface PingResponse {
  id: number;
  cardId: number;
  cardTitle: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  senderLinkedIn?: string;
  message?: string;
  status: string;
  createdAt: string;
}

export interface CreatePingRequest { cardId: number; message?: string; }

export interface ProfileResponse {
  userId: string;
  email: string;
  fullName: string;
  collegeName?: string;
  department?: string;
  gradYear?: number;
  bio?: string;
  avatarUrl?: string;
  phoneNumber?: string;
  linkedInUrl?: string;
  gitHubUrl?: string;
  skills: string[];
}

export interface UpdateProfileRequest {
  fullName: string;
  collegeName?: string;
  department?: string;
  gradYear?: number;
  bio?: string;
  avatarUrl?: string;
  phoneNumber?: string;
  linkedInUrl?: string;
  gitHubUrl?: string;
  skills: string[];
}
