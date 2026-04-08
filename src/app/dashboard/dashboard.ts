import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../core/auth.service';
import { CardService } from '../core/card.service';
import { PingService } from '../core/ping.service';
import { CardResponse } from '../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class='min-h-screen'>
  <!-- Header -->
  <header class='sticky top-0 z-50 liquid-glass border-b border-white/30 px-6 py-4'>
    <div class='max-w-7xl mx-auto flex items-center justify-between'>
      <div class='flex items-center gap-3'>
        <div class='p-2 rounded-xl bg-blue-600 text-white'><mat-icon>hub</mat-icon></div>
        <span class='text-xl font-extrabold text-slate-900 font-display'>SkillSpace</span>
      </div>
      <nav class='hidden md:flex items-center gap-2'>
        <button (click)='activeTab.set("all")' class='btn text-sm py-2 px-4'
          [class.btn-primary]='activeTab()==="all"' [class.btn-glass]='activeTab()!=="all"'>Explore</button>
        <button (click)='activeTab.set("mine")' class='btn text-sm py-2 px-4'
          [class.btn-primary]='activeTab()==="mine"' [class.btn-glass]='activeTab()!=="mine"'>My Cards</button>
        <button (click)='activeTab.set("pings")' class='btn text-sm py-2 px-4'
          [class.btn-primary]='activeTab()==="pings"' [class.btn-glass]='activeTab()!=="pings"'>Pings</button>
      </nav>
      <div class='flex items-center gap-2'>
        <a routerLink='/cards/new' class='btn btn-primary py-2 px-4 text-sm'>
          <mat-icon>add</mat-icon> New Card
        </a>
        <a routerLink='/profile' class='btn btn-glass py-2 px-3 text-sm'>
          <mat-icon>person</mat-icon>
        </a>
        <button (click)='logout()' class='btn btn-glass py-2 px-3 text-sm text-red-500'>
          <mat-icon>logout</mat-icon>
        </button>
      </div>
    </div>
  </header>

  <div class='max-w-7xl mx-auto px-6 py-8'>

    <!-- Explore All Cards -->
    @if (activeTab() === 'all') {
      <div class='card mb-6 border border-white/50 flex flex-wrap gap-4 items-end'>
        <div class='flex-1 min-w-[160px]'>
          <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>College</label>
          <input [(ngModel)]='filterCollege' (ngModelChange)='loadAll()' class='input-field' placeholder='Filter by college'>
        </div>
        <div class='flex-1 min-w-[160px]'>
          <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Skill Tag</label>
          <input [(ngModel)]='filterSkill' (ngModelChange)='loadAll()' class='input-field' placeholder='e.g. React, Python'>
        </div>
        <div class='flex-1 min-w-[140px]'>
          <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Type</label>
          <select [(ngModel)]='filterType' (ngModelChange)='loadAll()' class='input-field'>
            <option value=''>All Types</option>
            <option value='Project'>Project</option>
            <option value='StudyTogether'>Study Together</option>
          </select>
        </div>
        <div class='flex-1 min-w-[140px]'>
          <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Sort</label>
          <select [(ngModel)]='sortBy' (ngModelChange)='loadAll()' class='input-field'>
            <option value='newest'>Newest</option>
            <option value='popular'>Most Pings</option>
            <option value='oldest'>Oldest</option>
          </select>
        </div>
      </div>

      @if (loading()) {
        <div class='flex justify-center py-20'>
          <span class='w-10 h-10 border-2 border-blue-100 border-t-blue-600 rounded-full animate-spin'></span>
        </div>
      }

      @if (!loading() && allCards().length === 0) {
        <div class='card text-center text-slate-400 py-16'>
          <mat-icon class='!text-5xl mb-3 text-slate-300'>search_off</mat-icon>
          <p class='font-bold'>No cards found. Try adjusting your filters.</p>
        </div>
      }

      <div class='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'>
        @for (card of allCards(); track card.id) {
          <div class='card border border-white/50 shadow-lg hover:shadow-xl transition-shadow space-y-4'>
            <div class='flex items-start justify-between'>
              <span class='px-3 py-1 rounded-full text-xs font-bold'
                [class.bg-blue-50]='card.cardType==="Project"' [class.text-blue-700]='card.cardType==="Project"'
                [class.bg-violet-50]='card.cardType!=="Project"' [class.text-violet-700]='card.cardType!=="Project"'>
                {{ card.cardType }}
              </span>
              <span class='text-xs text-slate-400 flex items-center gap-1'>
                <mat-icon class='!text-sm'>campaign</mat-icon>{{ card.pingCount }}
              </span>
            </div>
            <div>
              <h3 class='text-lg font-extrabold text-slate-900'>{{ card.title }}</h3>
              <p class='text-sm text-slate-500 mt-1 line-clamp-2'>{{ card.description }}</p>
            </div>
            <div class='flex flex-wrap gap-2'>
              @for (tag of card.skillTags; track tag) {
                <span class='skill-tag'>{{ tag }}</span>
              }
            </div>
            <div class='border-t border-slate-100 pt-3 flex items-center justify-between'>
              <div>
                <p class='text-xs font-bold text-slate-700'>{{ card.ownerName }}</p>
                <p class='text-xs text-slate-400'>{{ card.ownerCollege }}</p>
              </div>
              <div class='flex gap-2'>
                <a [routerLink]="['/cards', card.id]" class='btn btn-glass py-2 px-3 text-xs'>
                  <mat-icon class='!text-sm'>open_in_new</mat-icon>
                </a>
                @if (card.ownerId !== authService.userId) {
                  <button (click)='pingCard(card)' class='btn btn-primary py-2 px-3 text-xs'>
                    <mat-icon class='!text-sm'>campaign</mat-icon> Ping
                  </button>
                }
              </div>
            </div>
          </div>
        }
      </div>
    }

    <!-- My Cards -->
    @if (activeTab() === 'mine') {
      <div class='mb-6 flex items-center justify-between'>
        <h2 class='text-2xl font-extrabold text-slate-900'>My Cards</h2>
        <a routerLink='/cards/new' class='btn btn-primary py-2 px-4 text-sm'>
          <mat-icon>add</mat-icon> New Card
        </a>
      </div>
      <div class='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'>
        @for (card of myCards(); track card.id) {
          <div class='card border border-white/50 shadow-lg space-y-3'>
            <div class='flex items-start justify-between'>
              <span class='px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700'>{{ card.cardType }}</span>
              <span class='text-xs px-2 py-0.5 rounded-full'
                [class.bg-green-50]='card.status==="Open"' [class.text-green-700]='card.status==="Open"'
                [class.bg-slate-100]='card.status!=="Open"' [class.text-slate-500]='card.status!=="Open"'>
                {{ card.status }}
              </span>
            </div>
            <h3 class='text-lg font-extrabold text-slate-900'>{{ card.title }}</h3>
            <p class='text-sm text-slate-500 line-clamp-2'>{{ card.description }}</p>
            <div class='flex flex-wrap gap-2'>
              @for (tag of card.skillTags; track tag) { <span class='skill-tag'>{{ tag }}</span> }
            </div>
            <div class='flex gap-2 pt-2'>
              <a [routerLink]="['/cards', card.id]" class='btn btn-glass py-2 px-3 text-xs flex-1'>View</a>
              <button (click)='deleteCard(card.id)' class='btn py-2 px-3 text-xs bg-red-50 text-red-600 hover:bg-red-100'>
                <mat-icon class='!text-sm'>delete</mat-icon>
              </button>
            </div>
          </div>
        }
        <a routerLink='/cards/new' class='card border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-blue-300 hover:text-blue-500 transition-colors cursor-pointer min-h-[180px]'>
          <mat-icon class='!text-4xl'>add_circle_outline</mat-icon>
          <span class='font-bold'>Create New Card</span>
        </a>
      </div>
    }

    <!-- Pings Tab -->
    @if (activeTab() === 'pings') {
      <div class='card border border-white/50 text-center space-y-4'>
        <mat-icon class='!text-5xl text-blue-400'>campaign</mat-icon>
        <h2 class='text-2xl font-extrabold text-slate-900'>Pings Manager</h2>
        <p class='text-slate-500'>View and manage all pings you've sent and received.</p>
        <a routerLink='/pings' class='btn btn-primary px-8 py-3 inline-flex'>
          Open Pings Manager <mat-icon>arrow_forward</mat-icon>
        </a>
      </div>
    }
  </div>
</div>`
})
export class Dashboard implements OnInit {
  authService = inject(AuthService);
  private cardSvc = inject(CardService);
  private pingSvc = inject(PingService);
  private router  = inject(Router);

  activeTab    = signal<'all' | 'mine' | 'pings'>('all');
  allCards     = signal<CardResponse[]>([]);
  myCards      = signal<CardResponse[]>([]);
  loading      = signal(false);
  filterCollege = '';
  filterSkill   = '';
  filterType    = '';
  sortBy        = 'newest';

  ngOnInit() { this.loadAll(); this.loadMine(); }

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
    this.cardSvc.getMine().subscribe(c => this.myCards.set(c));
  }

  pingCard(card: CardResponse) {
    this.pingSvc.create({ cardId: card.id }).subscribe({
      next: () => { alert('Pinged! The owner will see your interest.'); this.loadAll(); },
      error: e => alert(e.error?.message ?? 'Could not ping')
    });
  }

  deleteCard(id: number) {
    if (!confirm('Delete this card? This cannot be undone.')) return;
    this.cardSvc.delete(id).subscribe(() => this.loadMine());
  }

  logout() { this.authService.logout(); this.router.navigate(['/landing']); }
}
