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
<div class="min-h-screen page-content bg-glow-green-corner">
  <div class="max-w-2xl mx-auto px-4 md:px-6 py-6">

    <!-- Back -->
    <div class="flex items-center gap-3 mb-6">
      <a routerLink="/dashboard" class="btn btn-ghost py-2 px-3">
        <mat-icon class="!text-base">arrow_back</mat-icon>
      </a>
      <span class="text-sm font-medium" style="color:var(--text-secondary)">Back to Dashboard</span>
    </div>

    @if (loading()) {
      <div class="flex justify-center py-20">
        <span class="spinner spinner-light" style="width:32px;height:32px;border-width:3px"></span>
      </div>
    }

    <!-- Card view -->
    @if (card() && !editing()) {
      <div class="card space-y-5 animate-fade-up">
        <!-- Header badges -->
        <div class="flex items-center justify-between flex-wrap gap-2">
          <span [class]="card()!.cardType === 'Project' ? 'badge badge-project' : 'badge badge-study'">
            {{ card()!.cardType === 'StudyTogether' ? 'Study Together' : card()!.cardType }}
          </span>
          <span [class]="card()!.status === 'Open' ? 'badge badge-open' : 'badge badge-closed'">
            {{ card()!.status }}
          </span>
        </div>

        <!-- Title & Description -->
        <div>
          <h1 class="font-display text-2xl font-bold mb-2" style="color:var(--text-primary)">{{ card()!.title }}</h1>
          <p class="text-sm leading-relaxed" style="color:var(--text-secondary)">{{ card()!.description }}</p>
        </div>

        <!-- Tags -->
        <div class="flex flex-wrap gap-2">
          @for (tag of card()!.skillTags; track tag) {
            <span class="skill-tag">{{ tag }}</span>
          }
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl p-4" style="background:var(--surface-2);border:1px solid var(--border)">
            <p class="label mb-1">People Needed</p>
            <p class="font-display font-bold text-xl" style="color:var(--text-primary)">{{ card()!.peopleNeeded }}</p>
          </div>
          <div class="rounded-xl p-4" style="background:var(--surface-2);border:1px solid var(--border)">
            <p class="label mb-1">Pings Received</p>
            <p class="font-display font-bold text-xl" style="color:var(--text-primary)">{{ card()!.pingCount }}</p>
          </div>
        </div>

        <div class="divider"></div>

        <!-- Owner info -->
        <div class="space-y-3">
          <p class="label">Posted by</p>
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm"
              style="background:rgba(0,200,83,0.1);color:var(--green-mid);border:1px solid rgba(0,200,83,0.2)">
              {{ card()!.ownerName?.charAt(0)?.toUpperCase() }}
            </div>
            <div class="space-y-1">
              <p class="font-semibold text-sm" style="color:var(--text-primary)">{{ card()!.ownerName }}</p>
              <p class="text-xs" style="color:var(--text-tertiary)">{{ card()!.ownerEmail }}</p>
              @if (card()!.ownerCollege) {
                <p class="text-xs" style="color:var(--text-secondary)">🎓 {{ card()!.ownerCollege }}</p>
              }
              @if (card()!.ownerPhone) {
                <p class="text-xs" style="color:var(--text-secondary)">📞 {{ card()!.ownerPhone }}</p>
              }
              <div class="flex gap-3 mt-1">
                @if (card()!.ownerLinkedIn) {
                  <a [href]="card()!.ownerLinkedIn" target="_blank" class="text-xs font-medium" style="color:var(--green-mid)">LinkedIn</a>
                }
                @if (card()!.ownerGitHub) {
                  <a [href]="card()!.ownerGitHub" target="_blank" class="text-xs font-medium" style="color:var(--green-mid)">GitHub</a>
                }
              </div>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex gap-3 pt-2">
          @if (card()!.ownerId !== authService.userId) {
            <button (click)="ping()" [disabled]="pingLoading()" class="btn btn-primary flex-1 py-3">
              @if (pingLoading()) { <span class="spinner"></span> }
              <mat-icon class="!text-base">campaign</mat-icon>
              Ping Owner
            </button>
          }
          @if (card()!.ownerId === authService.userId) {
            <button (click)="startEdit()" class="btn btn-secondary flex-1 py-3">
              <mat-icon class="!text-base">edit</mat-icon> Edit Card
            </button>
          }
        </div>

        @if (pingSuccess()) {
          <div class="px-4 py-3 rounded-xl text-sm" style="background:rgba(0,200,83,0.08);color:var(--green-mid);border:1px solid rgba(0,200,83,0.15)">
            ✓ Pinged! The owner will see your interest.
          </div>
        }
        @if (pingError()) {
          <div class="px-4 py-3 rounded-xl text-sm" style="background:rgba(255,59,48,0.08);color:#ff3b30;border:1px solid rgba(255,59,48,0.15)">
            {{ pingError() }}
          </div>
        }
      </div>
    }

    <!-- Edit Form -->
    @if (card() && editing()) {
      <div class="card space-y-5 animate-scale-in">
        <h2 class="font-display text-xl font-bold" style="color:var(--text-primary)">Edit Card</h2>

        <div>
          <label class="label">Title</label>
          <input [(ngModel)]="editTitle" class="input-field">
        </div>
        <div>
          <label class="label">Description</label>
          <textarea [(ngModel)]="editDescription" class="input-field resize-none" style="height:112px"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="label">Type</label>
            <select [(ngModel)]="editCardType" class="input-field">
              <option value="Project">Project</option>
              <option value="StudyTogether">Study Together</option>
            </select>
          </div>
          <div>
            <label class="label">Status</label>
            <select [(ngModel)]="editStatus" class="input-field">
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
        <div>
          <label class="label">People Needed</label>
          <input type="number" [(ngModel)]="editPeopleNeeded" class="input-field" min="2" max="20">
        </div>
        <div>
          <label class="label">Skill Tags <span class="normal-case font-normal" style="color:var(--text-tertiary)">(comma separated)</span></label>
          <input [(ngModel)]="editSkillTags" class="input-field">
        </div>
        <div class="flex gap-3">
          <button (click)="saveEdit()" [disabled]="editLoading()" class="btn btn-primary flex-1 py-3">
            @if (editLoading()) { <span class="spinner"></span> }
            Save Changes
          </button>
          <button (click)="editing.set(false)" class="btn btn-ghost py-3 px-6">Cancel</button>
        </div>
      </div>
    }
  </div>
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
