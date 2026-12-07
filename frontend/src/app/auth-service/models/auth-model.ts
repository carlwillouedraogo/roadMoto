import { Component } from '@angular/core';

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
  role: string;
}
