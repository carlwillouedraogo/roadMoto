export interface LoginRequest {
  email: string;
  motDePasse: string;
}

export interface LoginResponse {
  token: string;
  expiresIn: number;
}

export interface UserResponse {
  email: string;
  roles: string[];
}

export const NIVEAUX = ['TOURING', 'SPORT', 'SPORTIF', 'DECOUVERTE'] as const;
export type Niveau = (typeof NIVEAUX)[number];

export interface InscriptionRequest {
  email: string;
  motDePasse: string;
  pseudo: string;
  motoModele: string;
  niveau: Niveau | '';
}

export interface InscriptionResponse {
  id: number;
  email: string;
  pseudo: string;
  niveau: Niveau;
}
