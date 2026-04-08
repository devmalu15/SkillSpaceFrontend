import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { ProfileResponse, UpdateProfileRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);
  private api  = inject(AuthService).API;

  getMyProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.api}/api/profile`);
  }

  getProfile(userId: string): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.api}/api/profile/${userId}`);
  }

  updateProfile(req: UpdateProfileRequest): Observable<ProfileResponse> {
    return this.http.put<ProfileResponse>(`${this.api}/api/profile`, req);
  }
}
