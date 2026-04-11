import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { PingService } from '../core/ping.service';
import { PingResponse } from '../models/models';

@Component({
  selector: 'app-pings',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class="min-h-screen page-content bg-glow-green-corner">
  <div class="max-w-3xl mx-auto px-4 md:px-6 py-6">

    <!-- Header -->
    <div class="flex items-center gap-3 mb-6">
      <a routerLink="/dashboard" class="btn btn-ghost py-2 px-3">
        <mat-icon class="!text-base">arrow_back</mat-icon>
      </a>
      <div>
        <h1 class="font-display text-2xl font-bold" style="color:var(--text-primary)">Pings</h1>
        <p class="text-xs mt-0.5" style="color:var(--text-tertiary)">Manage interest in your cards</p>
      </div>
    </div>

    <!-- Tab selector -->
    <div class="flex gap-2 mb-5 p-1 rounded-xl" style="background:var(--surface-2);width:fit-content">
      <button (click)="tab.set('received')" class="btn py-2 px-5 text-sm font-medium transition-all relative"
        [style]="tab()==='received' ? 'background:var(--surface-4);color:var(--text-primary)' : 'background:transparent;color:var(--text-tertiary)'"
        style.border-radius="8px">
        Received
        @if (pendingCount() > 0) {
          <span class="ml-2 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] font-bold px-1"
            style="background:linear-gradient(135deg,var(--green-start),var(--green-mid));color:#000">
            {{ pendingCount() }}
          </span>
        }
      </button>
      <button (click)="tab.set('sent')" class="btn py-2 px-5 text-sm font-medium transition-all"
        [style]="tab()==='sent' ? 'background:var(--surface-4);color:var(--text-primary)' : 'background:transparent;color:var(--text-tertiary)'"
        style.border-radius="8px">
        Sent ({{ sent().length }})
      </button>
    </div>

    @if (loading()) {
      <div class="flex justify-center py-16">
        <span class="spinner spinner-light" style="width:28px;height:28px;border-width:2px"></span>
      </div>
    }

    <!-- Received pings -->
    @if (!loading() && tab() === 'received') {
      <div class="space-y-3">
        @for (ping of received(); track ping.id) {
          <div class="card card-hover space-y-3 animate-fade-up" style="padding:20px">
            <div class="flex items-start justify-between gap-4">
              <div class="flex items-start gap-3">
                <div class="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm"
                  style="background:rgba(0,200,83,0.1);color:var(--green-mid);border:1px solid rgba(0,200,83,0.15)">
                  {{ ping.senderName?.charAt(0)?.toUpperCase() }}
                </div>
                <div class="space-y-0.5">
                  <p class="font-semibold text-sm" style="color:var(--text-primary)">{{ ping.senderName }}</p>
                  <p class="text-xs" style="color:var(--text-tertiary)">{{ ping.senderEmail }}</p>
                  @if (ping.senderPhone) {
                    <p class="text-xs" style="color:var(--text-secondary)">📞 {{ ping.senderPhone }}</p>
                  }
                  @if (ping.senderLinkedIn) {
                    <a [href]="ping.senderLinkedIn" target="_blank" class="text-xs font-medium" style="color:var(--green-mid)">LinkedIn →</a>
                  }
                </div>
              </div>
              <span [class]="statusClass(ping.status)">{{ ping.status }}</span>
            </div>

            <p class="text-xs" style="color:var(--text-tertiary)">
              Card: <span class="font-medium" style="color:var(--text-secondary)">{{ ping.cardTitle }}</span>
            </p>

            @if (ping.message) {
              <div class="px-4 py-3 rounded-xl text-sm italic" style="background:var(--surface-2);color:var(--text-secondary);border:1px solid var(--border)">
                "{{ ping.message }}"
              </div>
            }

            @if (ping.status === 'Pending') {
              <div class="flex gap-2 pt-1">
                <button (click)="updateStatus(ping, 'Accepted')" class="btn btn-primary py-2 px-4 text-sm flex-1">
                  <mat-icon class="!text-sm">check</mat-icon> Accept
                </button>
                <button (click)="updateStatus(ping, 'Rejected')" class="btn btn-danger py-2 px-4 text-sm flex-1">
                  <mat-icon class="!text-sm">close</mat-icon> Reject
                </button>
              </div>
            }
          </div>
        }
        @if (received().length === 0) {
          <div class="card text-center py-16">
            <mat-icon class="!text-5xl mb-3" style="color:var(--text-tertiary)">inbox</mat-icon>
            <p class="font-medium mb-1" style="color:var(--text-secondary)">No pings received yet</p>
            <p class="text-sm" style="color:var(--text-tertiary)">When someone pings your cards, they'll appear here.</p>
          </div>
        }
      </div>
    }

    <!-- Sent pings -->
    @if (!loading() && tab() === 'sent') {
      <div class="space-y-3">
        @for (ping of sent(); track ping.id) {
          <div class="card animate-fade-up" style="padding:20px">
            <div class="flex items-center justify-between gap-4 mb-2">
              <p class="font-semibold text-sm" style="color:var(--text-primary)">{{ ping.cardTitle }}</p>
              <span [class]="statusClass(ping.status)">{{ ping.status }}</span>
            </div>
            @if (ping.message) {
              <div class="px-4 py-3 rounded-xl text-sm italic mb-2" style="background:var(--surface-2);color:var(--text-secondary);border:1px solid var(--border)">
                "{{ ping.message }}"
              </div>
            }
            <p class="text-xs" style="color:var(--text-tertiary)">Sent {{ ping.createdAt | date:'mediumDate' }}</p>
          </div>
        }
        @if (sent().length === 0) {
          <div class="card text-center py-16">
            <mat-icon class="!text-5xl mb-3" style="color:var(--text-tertiary)">send</mat-icon>
            <p class="font-medium mb-1" style="color:var(--text-secondary)">No pings sent yet</p>
            <p class="text-sm" style="color:var(--text-tertiary)">Browse cards and ping ones you're interested in.</p>
          </div>
        }
      </div>
    }
  </div>
</div>`
})
export class Pings implements OnInit {
  private pingSvc = inject(PingService);

  tab      = signal<'received' | 'sent'>('received');
  received = signal<PingResponse[]>([]);
  sent     = signal<PingResponse[]>([]);
  loading  = signal(true);

  pendingCount() {
    return this.received().filter(p => p.status === 'Pending').length;
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      'Pending': 'badge badge-pending',
      'Accepted': 'badge badge-accepted',
      'Rejected': 'badge badge-rejected',
    };
    return map[status] || 'badge';
  }

  ngOnInit() {
    this.pingSvc.getReceived().subscribe({ next: p => this.received.set(p), error: () => {} });
    this.pingSvc.getSent().subscribe({
      next: p => { this.sent.set(p); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  updateStatus(ping: PingResponse, status: string) {
    this.pingSvc.updateStatus(ping.id, status).subscribe(updated => {
      this.received.update(arr => arr.map(p => p.id === updated.id ? updated : p));
    });
  }
}
