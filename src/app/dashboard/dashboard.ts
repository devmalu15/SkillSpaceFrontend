import { ChangeDetectionStrategy, Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../core/auth.service';
import { CardService } from '../core/card.service';
import { PingService } from '../core/ping.service';
import { CardResponse, PingResponse } from '../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class="min-h-screen page-content">

  <!-- Desktop Header -->
  <header class="sticky top-0 z-50 glass border-b px-5 py-3.5" style="border-color:var(--border)">
    <div class="max-w-7xl mx-auto flex items-center justify-between gap-4">
      <!-- Logo -->
      <span class="font-display text-xl font-bold tracking-tight flex-shrink-0">
        <span class="text-green-gradient">S</span><span style="color:var(--text-primary)">kill</span><span class="text-green-gradient">S</span><span style="color:var(--text-primary)">pace</span>
      </span>

      <!-- Desktop Nav -->
      <nav class="hidden md:flex items-center gap-1">
        <button (click)="activeTab.set('all')" class="btn py-2 px-4 text-sm font-medium transition-all"
          [style]="activeTab()==='all' ? 'background:rgba(0,200,83,0.1);color:var(--green-mid);border:1px solid rgba(0,200,83,0.2)' : 'background:transparent;color:var(--text-secondary);border:1px solid transparent'"
          style.border-radius="10px">
          Explore
        </button>
        <button (click)="activeTab.set('mine')" class="btn py-2 px-4 text-sm font-medium transition-all"
          [style]="activeTab()==='mine' ? 'background:rgba(0,200,83,0.1);color:var(--green-mid);border:1px solid rgba(0,200,83,0.2)' : 'background:transparent;color:var(--text-secondary);border:1px solid transparent'"
          style.border-radius="10px">
          My Cards
        </button>
        <button (click)="goToPings()" class="btn py-2 px-4 text-sm font-medium transition-all relative"
          [style]="'background:transparent;color:var(--text-secondary);border:1px solid transparent'"
          style.border-radius="10px">
          <mat-icon class="!text-base">campaign</mat-icon>
          Pings
          @if (pendingPingCount() > 0) {
            <span class="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full text-[10px] font-bold flex items-center justify-center px-1"
              style="background:linear-gradient(135deg,var(--green-start),var(--green-mid));color:#000">
              {{ pendingPingCount() }}
            </span>
          }
        </button>
      </nav>

      <!-- Right Actions -->
      <div class="flex items-center gap-2">
        <a routerLink="/cards/new" class="btn btn-primary py-2 px-4 text-sm hidden sm:inline-flex">
          <mat-icon class="!text-base">add</mat-icon>
          New Card
        </a>
        <a routerLink="/profile" class="btn btn-ghost py-2 px-3 text-sm hidden md:inline-flex">
          <mat-icon class="!text-base">person</mat-icon>
        </a>
        <button (click)="logout()" class="btn btn-ghost py-2 px-3 text-sm hidden md:inline-flex" style="color:#ff3b30;border-color:rgba(255,59,48,0.2)">
          <mat-icon class="!text-base">logout</mat-icon>
        </button>
      </div>
    </div>
  </header>

  <!-- Main Content -->
  <div class="max-w-7xl mx-auto px-4 md:px-6 py-6">

    <!-- Explore Tab -->
    @if (activeTab() === 'all') {
      <div class="animate-fade-up">
        <!-- Filters -->
        <div class="card mb-5" style="padding:20px">
          <div class="flex flex-wrap gap-3">
            <div class="flex-1 min-w-[140px]">
              <label class="label">College</label>
              <input [(ngModel)]="filterCollege" (ngModelChange)="loadAll()" class="input-field" placeholder="Filter by college">
            </div>
            <div class="flex-1 min-w-[140px]">
              <label class="label">Skill</label>
              <input [(ngModel)]="filterSkill" (ngModelChange)="loadAll()" class="input-field" placeholder="e.g. React, Python">
            </div>
            <div class="flex-1 min-w-[120px]">
              <label class="label">Type</label>
              <select [(ngModel)]="filterType" (ngModelChange)="loadAll()" class="input-field">
                <option value="">All Types</option>
                <option value="Project">Project</option>
                <option value="StudyTogether">Study Together</option>
              </select>
            </div>
            <div class="flex-1 min-w-[120px]">
              <label class="label">Sort</label>
              <select [(ngModel)]="sortBy" (ngModelChange)="loadAll()" class="input-field">
                <option value="newest">Newest</option>
                <option value="popular">Most Pings</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>
          </div>
        </div>

        @if (loading()) {
          <div class="flex justify-center py-20">
            <span class="spinner spinner-light" style="width:32px;height:32px;border-width:3px"></span>
          </div>
        }

        @if (!loading() && allCards().length === 0) {
          <div class="card text-center py-16">
            <mat-icon class="!text-5xl mb-3" style="color:var(--text-tertiary)">search_off</mat-icon>
            <p class="font-medium" style="color:var(--text-secondary)">No cards found. Try adjusting your filters.</p>
          </div>
        }

        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 stagger">
          @for (card of allCards(); track card.id) {
            <div class="card card-hover animate-fade-up space-y-4" style="opacity:0">
              <div class="flex items-start justify-between">
                <span [class]="card.cardType === 'Project' ? 'badge badge-project' : 'badge badge-study'">
                  {{ card.cardType === 'StudyTogether' ? 'Study Together' : card.cardType }}
                </span>
                <span class="text-xs flex items-center gap-1" style="color:var(--text-tertiary)">
                  <mat-icon class="!text-sm">campaign</mat-icon>{{ card.pingCount }}
                </span>
              </div>
              <div>
                <h3 class="font-display font-bold text-base leading-snug mb-1" style="color:var(--text-primary)">{{ card.title }}</h3>
                <p class="text-sm line-clamp-2" style="color:var(--text-secondary)">{{ card.description }}</p>
              </div>
              <div class="flex flex-wrap gap-1.5">
                @for (tag of card.skillTags.slice(0, 4); track tag) {
                  <span class="skill-tag">{{ tag }}</span>
                }
                @if (card.skillTags.length > 4) {
                  <span class="skill-tag" style="opacity:0.6">+{{ card.skillTags.length - 4 }}</span>
                }
              </div>
              <div class="divider"></div>
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-xs font-semibold" style="color:var(--text-primary)">{{ card.ownerName }}</p>
                  <p class="text-xs" style="color:var(--text-tertiary)">{{ card.ownerCollege }}</p>
                </div>
                <div class="flex gap-2">
                  <a [routerLink]="['/cards', card.id]" class="btn btn-ghost py-1.5 px-3 text-xs">
                    <mat-icon class="!text-sm">open_in_new</mat-icon>
                  </a>
                  @if (card.ownerId !== authService.userId) {
                    <button (click)="pingCard(card)" class="btn btn-primary py-1.5 px-3 text-xs">
                      <mat-icon class="!text-sm">campaign</mat-icon> Ping
                    </button>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    }

    <!-- My Cards Tab -->
    @if (activeTab() === 'mine') {
      <div class="animate-fade-up">
        <div class="flex items-center justify-between mb-5">
          <h2 class="font-display text-xl font-bold" style="color:var(--text-primary)">My Cards</h2>
          <a routerLink="/cards/new" class="btn btn-primary py-2 px-4 text-sm">
            <mat-icon class="!text-base">add</mat-icon> New Card
          </a>
        </div>

        @if (mineLoading()) {
          <div class="flex justify-center py-20">
            <span class="spinner spinner-light" style="width:32px;height:32px;border-width:3px"></span>
          </div>
        }

        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          @for (card of myCards(); track card.id) {
            <div class="card card-hover space-y-3">
              <div class="flex items-start justify-between">
                <span [class]="card.cardType === 'Project' ? 'badge badge-project' : 'badge badge-study'">
                  {{ card.cardType === 'StudyTogether' ? 'Study Together' : card.cardType }}
                </span>
                <span [class]="card.status === 'Open' ? 'badge badge-open' : 'badge badge-closed'">{{ card.status }}</span>
              </div>
              <h3 class="font-display font-bold text-base" style="color:var(--text-primary)">{{ card.title }}</h3>
              <p class="text-sm line-clamp-2" style="color:var(--text-secondary)">{{ card.description }}</p>
              <div class="flex flex-wrap gap-1.5">
                @for (tag of card.skillTags.slice(0, 3); track tag) {
                  <span class="skill-tag">{{ tag }}</span>
                }
              </div>
              <div class="divider"></div>
              <div class="flex items-center gap-2 pt-1">
                <span class="text-xs flex items-center gap-1" style="color:var(--text-tertiary)">
                  <mat-icon class="!text-sm">campaign</mat-icon>{{ card.pingCount }} pings
                </span>
                <div class="flex-1"></div>
                <a [routerLink]="['/cards', card.id]" class="btn btn-ghost py-1.5 px-3 text-xs">View</a>
                <button (click)="deleteCard(card.id)" class="btn btn-danger py-1.5 px-2.5 text-xs">
                  <mat-icon class="!text-sm">delete</mat-icon>
                </button>
              </div>
            </div>
          }
          <!-- Add card placeholder -->
          <a routerLink="/cards/new" class="card flex flex-col items-center justify-center gap-3 min-h-[180px] cursor-pointer transition-all duration-300"
            style="border-style:dashed;border-color:var(--surface-4);color:var(--text-tertiary)"
            onmouseover="this.style.borderColor='rgba(0,200,83,0.3)';this.style.color='var(--green-mid)'"
            onmouseout="this.style.borderColor='var(--surface-4)';this.style.color='var(--text-tertiary)'">
            <mat-icon class="!text-3xl">add_circle_outline</mat-icon>
            <span class="text-sm font-medium">Create New Card</span>
          </a>
        </div>
      </div>
    }
  </div>

  <!-- Mobile Bottom Nav -->
  <div class="mobile-nav md:hidden">
    <button (click)="activeTab.set('all')" class="mobile-nav-item" [class.active]="activeTab()==='all'">
      <mat-icon>explore</mat-icon>
      <span>Explore</span>
    </button>
    <button (click)="activeTab.set('mine')" class="mobile-nav-item" [class.active]="activeTab()==='mine'">
      <mat-icon>style</mat-icon>
      <span>My Cards</span>
    </button>
    <a routerLink="/cards/new" class="mobile-nav-item">
      <div class="w-10 h-10 rounded-2xl flex items-center justify-center -mt-4"
        style="background:linear-gradient(135deg,var(--green-start),var(--green-mid))">
        <mat-icon style="color:#000;font-size:22px!important;width:22px!important;height:22px!important">add</mat-icon>
      </div>
      <span style="color:transparent">New</span>
    </a>
    <button (click)="goToPings()" class="mobile-nav-item relative">
      <div class="relative">
        <mat-icon>campaign</mat-icon>
        @if (pendingPingCount() > 0) {
          <span class="ping-dot"></span>
        }
      </div>
      <span>Pings</span>
    </button>
    <a routerLink="/profile" class="mobile-nav-item">
      <mat-icon>person</mat-icon>
      <span>Profile</span>
    </a>
  </div>
</div>`
})
export class Dashboard implements OnInit {
  authService = inject(AuthService);
  private cardSvc = inject(CardService);
  private pingSvc = inject(PingService);
  private router  = inject(Router);

  activeTab    = signal<'all' | 'mine'>('all');
  allCards     = signal<CardResponse[]>([]);
  myCards      = signal<CardResponse[]>([]);
  loading      = signal(false);
  mineLoading  = signal(false);
  receivedPings = signal<PingResponse[]>([]);

  filterCollege = '';
  filterSkill   = '';
  filterType    = '';
  sortBy        = 'newest';

  pendingPingCount = computed(() =>
    this.receivedPings().filter(p => p.status === 'Pending').length
  );

  ngOnInit() {
    this.loadAll();
    this.loadMine();
    this.loadPings();
  }

  loadAll() {
    this.loading.set(true);
    this.cardSvc.getAll(
      this.filterCollege || undefined,
      this.filterSkill   || undefined,
      this.filterType    || undefined,
      this.sortBy        || undefined
    ).subscribe({
      next: c => { this.allCards.set(c); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  loadMine() {
    this.mineLoading.set(true);
    this.cardSvc.getMine().subscribe({
      next: c => { this.myCards.set(c); this.mineLoading.set(false); },
      error: () => this.mineLoading.set(false)
    });
  }

  loadPings() {
    this.pingSvc.getReceived().subscribe({
      next: p => this.receivedPings.set(p),
      error: () => {}
    });
  }

  pingCard(card: CardResponse) {
    this.pingSvc.create({ cardId: card.id }).subscribe({
      next: () => { this.loadAll(); },
      error: e => alert(e.error?.message ?? 'Could not ping')
    });
  }

  deleteCard(id: number) {
    if (!confirm('Delete this card? This cannot be undone.')) return;
    this.cardSvc.delete(id).subscribe(() => this.loadMine());
  }

  goToPings() {
    this.router.navigate(['/pings']);
  }

  logout() { this.authService.logout(); this.router.navigate(['/landing']); }
}
