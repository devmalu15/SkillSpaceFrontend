import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { CardResponse, CreateCardRequest, UpdateCardRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CardService {
  private http = inject(HttpClient);
  private api  = inject(AuthService).API;

  getAll(college?: string, skill?: string, type?: string, sort?: string): Observable<CardResponse[]> {
    let params = new HttpParams();
    if (college) params = params.set('college', college);
    if (skill)   params = params.set('skill',   skill);
    if (type)    params = params.set('type',    type);
    if (sort)    params = params.set('sort',    sort);
    return this.http.get<CardResponse[]>(`${this.api}/api/cards`, { params });
  }

  getMine(): Observable<CardResponse[]> {
    return this.http.get<CardResponse[]>(`${this.api}/api/cards/mine`);
  }

  getById(id: number): Observable<CardResponse> {
    return this.http.get<CardResponse>(`${this.api}/api/cards/${id}`);
  }

  create(req: CreateCardRequest): Observable<CardResponse> {
    return this.http.post<CardResponse>(`${this.api}/api/cards`, req);
  }

  update(id: number, req: UpdateCardRequest): Observable<CardResponse> {
    return this.http.put<CardResponse>(`${this.api}/api/cards/${id}`, req);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.api}/api/cards/${id}`);
  }
}
