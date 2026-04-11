import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { PingResponse } from '../../models';

@Component({
  selector: 'app-pings',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pings.component.html',
  styleUrls: ['./pings.component.css']
})
export class PingsComponent implements OnInit {
  tab: 'received' | 'sent' = 'received';
  received: PingResponse[] = [];
  sent: PingResponse[] = [];
  loading = true;
  actionLoading: number | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.loadPings(); }

  loadPings(): void {
    this.loading = true;
    let receivedDone = false;
    let sentDone = false;

    this.api.get<PingResponse[]>('/api/pings/received').subscribe({
      next: (data) => {
        this.received = data;
        receivedDone = true;
        if (sentDone) this.loading = false;
      },
      error: () => { receivedDone = true; if (sentDone) this.loading = false; }
    });

    this.api.get<PingResponse[]>('/api/pings/sent').subscribe({
      next: (data) => {
        this.sent = data;
        sentDone = true;
        if (receivedDone) this.loading = false;
      },
      error: () => { sentDone = true; if (receivedDone) this.loading = false; }
    });
  }

  get pingsToShow(): PingResponse[] {
    return this.tab === 'received' ? this.received : this.sent;
  }

  setTab(tab: 'received' | 'sent'): void { this.tab = tab; }

  handleUpdateStatus(id: number, status: string): void {
    this.actionLoading = id;
    this.api.patch<PingResponse>(`/api/pings/${id}/status`, JSON.stringify(status), { 'Content-Type': 'application/json' }).subscribe({
      next: (updated) => {
        this.received = this.received.map(p => p.id === id ? updated : p);
        this.actionLoading = null;
      },
      error: () => { this.actionLoading = null; }
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }

  getStatusClass(status: string): string {
    if (status === 'Pending') return 'status-pending';
    if (status === 'Accepted') return 'status-accepted';
    return 'status-rejected';
  }
}
