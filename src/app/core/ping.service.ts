import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { CreatePingRequest, PingResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class PingService {
  private http = inject(HttpClient);
  private api  = inject(AuthService).API;

  create(req: CreatePingRequest): Observable<PingResponse> {
    return this.http.post<PingResponse>(`${this.api}/api/pings`, req);
  }

  getReceived(): Observable<PingResponse[]> {
    return this.http.get<PingResponse[]>(`${this.api}/api/pings/received`);
  }

  getSent(): Observable<PingResponse[]> {
    return this.http.get<PingResponse[]>(`${this.api}/api/pings/sent`);
  }

  updateStatus(id: number, status: string): Observable<PingResponse> {
    return this.http.patch<PingResponse>(
      `${this.api}/api/pings/${id}/status`,
      JSON.stringify(status),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }
}
