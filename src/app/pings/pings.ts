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
<div class='min-h-screen max-w-5xl mx-auto px-6 py-8'>
  <div class='flex items-center gap-3 mb-8'>
    <a routerLink='/dashboard' class='btn btn-glass py-2 px-3'><mat-icon>arrow_back</mat-icon></a>
    <div>
      <h1 class='text-3xl font-extrabold text-slate-900'>Pings Manager</h1>
      <p class='text-sm text-slate-400'>Manage interest in your cards and cards you've pinged</p>
    </div>
  </div>

  <!-- Tabs -->
  <div class='flex gap-2 mb-6'>
    <button (click)='tab.set("received")' class='btn py-2 px-4 text-sm'
      [class.btn-primary]='tab()==="received"' [class.btn-glass]='tab()!=="received"'>
      <mat-icon class='!text-sm'>inbox</mat-icon> Received ({{ received().length }})
    </button>
    <button (click)='tab.set("sent")' class='btn py-2 px-4 text-sm'
      [class.btn-primary]='tab()==="sent"' [class.btn-glass]='tab()!=="sent"'>
      <mat-icon class='!text-sm'>send</mat-icon> Sent ({{ sent().length }})
    </button>
  </div>

  <!-- Received pings -->
  @if (tab() === 'received') {
    <div class='space-y-4'>
      @for (ping of received(); track ping.id) {
        <div class='card border border-white/50 shadow space-y-3 animate-fade-in'>
          <div class='flex items-start justify-between'>
            <div class='space-y-0.5'>
              <p class='font-bold text-slate-900'>{{ ping.senderName }}</p>
              <p class='text-xs text-slate-400'>{{ ping.senderEmail }}</p>
              @if (ping.senderPhone)   { <p class='text-xs text-slate-500'>📞 {{ ping.senderPhone }}</p> }
              @if (ping.senderLinkedIn){ <a [href]='ping.senderLinkedIn' target='_blank' class='text-xs text-blue-600 hover:underline'>🔗 LinkedIn</a> }
            </div>
            <span class='px-3 py-1 rounded-full text-xs font-bold'
              [class.bg-amber-50]='ping.status==="Pending"'   [class.text-amber-700]='ping.status==="Pending"'
              [class.bg-green-50]='ping.status==="Accepted"'  [class.text-green-700]='ping.status==="Accepted"'
              [class.bg-red-50]='ping.status==="Rejected"'    [class.text-red-700]='ping.status==="Rejected"'>
              {{ ping.status }}
            </span>
          </div>
          <p class='text-sm text-slate-600'>Card: <span class='font-bold'>{{ ping.cardTitle }}</span></p>
          @if (ping.message) { <p class='text-sm text-slate-500 italic bg-slate-50 p-3 rounded-xl'>"{{ ping.message }}"</p> }
          @if (ping.status === 'Pending') {
            <div class='flex gap-2'>
              <button (click)='updateStatus(ping, "Accepted")' class='btn btn-primary py-2 px-4 text-sm'>
                <mat-icon class='!text-sm'>check</mat-icon> Accept
              </button>
              <button (click)='updateStatus(ping, "Rejected")' class='btn py-2 px-4 text-sm bg-red-50 text-red-600 hover:bg-red-100'>
                <mat-icon class='!text-sm'>close</mat-icon> Reject
              </button>
            </div>
          }
        </div>
      }
      @if (received().length === 0) {
        <div class='card text-center text-slate-400 py-16'>
          <mat-icon class='!text-5xl mb-3 text-slate-300'>inbox</mat-icon>
          <p class='font-bold'>No pings received yet.</p>
          <p class='text-sm mt-1'>When someone pings your cards, they'll appear here.</p>
        </div>
      }
    </div>
  }

  <!-- Sent pings -->
  @if (tab() === 'sent') {
    <div class='space-y-4'>
      @for (ping of sent(); track ping.id) {
        <div class='card border border-white/50 shadow space-y-2 animate-fade-in'>
          <div class='flex items-center justify-between'>
            <p class='font-bold text-slate-900'>{{ ping.cardTitle }}</p>
            <span class='px-3 py-1 rounded-full text-xs font-bold'
              [class.bg-amber-50]='ping.status==="Pending"'   [class.text-amber-700]='ping.status==="Pending"'
              [class.bg-green-50]='ping.status==="Accepted"'  [class.text-green-700]='ping.status==="Accepted"'
              [class.bg-red-50]='ping.status==="Rejected"'    [class.text-red-700]='ping.status==="Rejected"'>
              {{ ping.status }}
            </span>
          </div>
          @if (ping.message) { <p class='text-sm text-slate-500 italic bg-slate-50 p-3 rounded-xl'>"{{ ping.message }}"</p> }
          <p class='text-xs text-slate-400'>Sent {{ ping.createdAt | date:'mediumDate' }}</p>
        </div>
      }
      @if (sent().length === 0) {
        <div class='card text-center text-slate-400 py-16'>
          <mat-icon class='!text-5xl mb-3 text-slate-300'>send</mat-icon>
          <p class='font-bold'>No pings sent yet.</p>
          <p class='text-sm mt-1'>Browse cards and ping ones you're interested in.</p>
        </div>
      }
    </div>
  }
</div>`
})
export class Pings implements OnInit {
  private pingSvc = inject(PingService);

  tab      = signal<'received' | 'sent'>('received');
  received = signal<PingResponse[]>([]);
  sent     = signal<PingResponse[]>([]);

  ngOnInit() {
    this.pingSvc.getReceived().subscribe(p => this.received.set(p));
    this.pingSvc.getSent().subscribe(p => this.sent.set(p));
  }

  updateStatus(ping: PingResponse, status: string) {
    this.pingSvc.updateStatus(ping.id, status).subscribe(updated => {
      this.received.update(arr => arr.map(p => p.id === updated.id ? updated : p));
    });
  }
}
