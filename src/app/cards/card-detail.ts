import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CardService } from '../core/card.service';
import { PingService } from '../core/ping.service';
import { AuthService } from '../core/auth.service';
import { CardResponse, UpdateCardRequest } from '../models/models';

@Component({
  selector: 'app-card-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class='min-h-screen max-w-3xl mx-auto px-6 py-8'>
  <div class='flex items-center gap-3 mb-8'>
    <a routerLink='/dashboard' class='btn btn-glass py-2 px-3'><mat-icon>arrow_back</mat-icon></a>
    <h1 class='text-2xl font-extrabold text-slate-900'>Card Detail</h1>
  </div>

  @if (loading()) {
    <div class='flex justify-center py-20'>
      <span class='w-10 h-10 border-2 border-blue-100 border-t-blue-600 rounded-full animate-spin'></span>
    </div>
  }

  @if (card() && !editing()) {
    <div class='card border border-white/50 shadow-2xl space-y-5 animate-fade-in'>
      <div class='flex items-start justify-between'>
        <span class='px-3 py-1 rounded-full text-xs font-bold'
          [class.bg-blue-50]='card()!.cardType==="Project"' [class.text-blue-700]='card()!.cardType==="Project"'
          [class.bg-violet-50]='card()!.cardType!=="Project"' [class.text-violet-700]='card()!.cardType!=="Project"'>
          {{ card()!.cardType }}
        </span>
        <span class='text-xs px-2 py-0.5 rounded-full'
          [class.bg-green-50]='card()!.status==="Open"' [class.text-green-700]='card()!.status==="Open"'
          [class.bg-slate-100]='card()!.status!=="Open"' [class.text-slate-500]='card()!.status!=="Open"'>
          {{ card()!.status }}
        </span>
      </div>

      <div>
        <h2 class='text-2xl font-extrabold text-slate-900'>{{ card()!.title }}</h2>
        <p class='text-slate-600 mt-2 leading-relaxed'>{{ card()!.description }}</p>
      </div>

      <div class='flex flex-wrap gap-2'>
        @for (tag of card()!.skillTags; track tag) { <span class='skill-tag'>{{ tag }}</span> }
      </div>

      <div class='grid grid-cols-2 gap-4 text-sm'>
        <div class='p-3 rounded-2xl bg-slate-50'>
          <p class='text-xs font-bold text-slate-400 uppercase tracking-wider mb-1'>People Needed</p>
          <p class='font-bold text-slate-900'>{{ card()!.peopleNeeded }}</p>
        </div>
        <div class='p-3 rounded-2xl bg-slate-50'>
          <p class='text-xs font-bold text-slate-400 uppercase tracking-wider mb-1'>Pings Received</p>
          <p class='font-bold text-slate-900'>{{ card()!.pingCount }}</p>
        </div>
      </div>

      <!-- Owner info -->
      <div class='border-t border-slate-100 pt-4 space-y-1'>
        <p class='text-xs font-bold text-slate-400 uppercase tracking-wider mb-2'>Posted by</p>
        <p class='font-bold text-slate-900'>{{ card()!.ownerName }}</p>
        <p class='text-sm text-slate-500'>{{ card()!.ownerEmail }}</p>
        @if (card()!.ownerCollege) { <p class='text-sm text-slate-500'>🎓 {{ card()!.ownerCollege }}</p> }
        @if (card()!.ownerPhone)   { <p class='text-sm text-slate-500'>📞 {{ card()!.ownerPhone }}</p> }
        @if (card()!.ownerLinkedIn){ <a [href]='card()!.ownerLinkedIn' target='_blank' class='text-sm text-blue-600 hover:underline'>🔗 LinkedIn</a> }
        @if (card()!.ownerGitHub)  { <a [href]='card()!.ownerGitHub'   target='_blank' class='text-sm text-blue-600 hover:underline'>🐙 GitHub</a> }
      </div>

      <!-- Actions -->
      <div class='flex gap-3 pt-2'>
        @if (card()!.ownerId !== authService.userId) {
          <button (click)='ping()' [disabled]='pingLoading()' class='btn btn-primary flex-1 py-3'>
            @if (pingLoading()) { <span class='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin'></span> }
            <mat-icon>campaign</mat-icon> Ping Owner
          </button>
        }
        @if (card()!.ownerId === authService.userId) {
          <button (click)='startEdit()' class='btn btn-glass flex-1 py-3'>
            <mat-icon>edit</mat-icon> Edit Card
          </button>
        }
      </div>

      @if (pingSuccess()) {
        <div class='p-3 rounded-xl bg-green-50 text-green-700 text-sm font-medium'>✅ Pinged! The owner will see your interest.</div>
      }
      @if (pingError()) {
        <div class='p-3 rounded-xl bg-red-50 text-red-600 text-sm font-medium'>{{ pingError() }}</div>
      }
    </div>
  }

  <!-- Edit Form -->
  @if (card() && editing()) {
    <div class='card border border-white/50 shadow-2xl space-y-5 animate-fade-in'>
      <h2 class='text-xl font-extrabold text-slate-900'>Edit Card</h2>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Title</label>
        <input [(ngModel)]='editTitle' class='input-field'>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Description</label>
        <textarea [(ngModel)]='editDescription' class='input-field h-28 resize-none'></textarea>
      </div>
      <div class='grid grid-cols-2 gap-4'>
        <div>
          <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Type</label>
          <select [(ngModel)]='editCardType' class='input-field'>
            <option value='Project'>Project</option>
            <option value='StudyTogether'>Study Together</option>
          </select>
        </div>
        <div>
          <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Status</label>
          <select [(ngModel)]='editStatus' class='input-field'>
            <option value='Open'>Open</option>
            <option value='Closed'>Closed</option>
          </select>
        </div>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>People Needed</label>
        <input type='number' [(ngModel)]='editPeopleNeeded' class='input-field' min='2' max='20'>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Skill Tags (comma separated)</label>
        <input [(ngModel)]='editSkillTags' class='input-field'>
      </div>
      <div class='flex gap-3'>
        <button (click)='saveEdit()' [disabled]='editLoading()' class='btn btn-primary flex-1 py-3'>
          @if (editLoading()) { <span class='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin'></span> }
          Save Changes
        </button>
        <button (click)='editing.set(false)' class='btn btn-glass py-3 px-6'>Cancel</button>
      </div>
    </div>
  }
</div>`
})
export class CardDetail implements OnInit {
  authService  = inject(AuthService);
  private route   = inject(ActivatedRoute);
  private router  = inject(Router);
  private cardSvc = inject(CardService);
  private pingSvc = inject(PingService);

  card        = signal<CardResponse | null>(null);
  loading     = signal(true);
  editing     = signal(false);
  pingLoading = signal(false);
  pingSuccess = signal(false);
  pingError   = signal('');
  editLoading = signal(false);

  editTitle       = '';
  editDescription = '';
  editCardType    = 'Project';
  editStatus      = 'Open';
  editPeopleNeeded = 2;
  editSkillTags   = '';

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.cardSvc.getById(id).subscribe({
      next: c => { this.card.set(c); this.loading.set(false); },
      error: () => { this.loading.set(false); this.router.navigate(['/dashboard']); }
    });
  }

  ping() {
    this.pingLoading.set(true); this.pingError.set(''); this.pingSuccess.set(false);
    this.pingSvc.create({ cardId: this.card()!.id }).subscribe({
      next: () => { this.pingSuccess.set(true); this.pingLoading.set(false); },
      error: e => { this.pingError.set(e.error?.message ?? 'Could not ping'); this.pingLoading.set(false); }
    });
  }

  startEdit() {
    const c = this.card()!;
    this.editTitle        = c.title;
    this.editDescription  = c.description;
    this.editCardType     = c.cardType;
    this.editStatus       = c.status;
    this.editPeopleNeeded = c.peopleNeeded;
    this.editSkillTags    = c.skillTags.join(', ');
    this.editing.set(true);
  }

  saveEdit() {
    this.editLoading.set(true);
    const req: UpdateCardRequest = {
      title: this.editTitle,
      description: this.editDescription,
      cardType: this.editCardType,
      status: this.editStatus,
      peopleNeeded: this.editPeopleNeeded,
      skillTags: this.editSkillTags.split(',').map(t => t.trim()).filter(Boolean)
    };
    this.cardSvc.update(this.card()!.id, req).subscribe({
      next: updated => { this.card.set(updated); this.editing.set(false); this.editLoading.set(false); },
      error: () => this.editLoading.set(false)
    });
  }
}
