import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CardService } from '../core/card.service';

@Component({
  selector: 'app-create-card',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class="min-h-screen page-content bg-glow-green-corner flex items-start justify-center px-4 py-8">
  <div class="w-full max-w-xl animate-fade-up">

    <!-- Header -->
    <div class="flex items-center gap-3 mb-6">
      <a routerLink="/dashboard" class="btn btn-ghost py-2 px-3">
        <mat-icon class="!text-base">arrow_back</mat-icon>
      </a>
      <div>
        <h1 class="font-display text-2xl font-bold" style="color:var(--text-primary)">Create a Card</h1>
        <p class="text-xs mt-0.5" style="color:var(--text-tertiary)">Post a project or study-together opportunity</p>
      </div>
    </div>

    <div class="card space-y-5" style="padding:28px">
      <div>
        <label class="label">Title *</label>
        <input [(ngModel)]="title" class="input-field" placeholder="e.g. Build a SaaS with React + Node">
      </div>

      <div>
        <label class="label">Description *</label>
        <textarea [(ngModel)]="description" class="input-field resize-none" style="height:112px"
          placeholder="Describe your project or study goal in detail..."></textarea>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="label">Type</label>
          <select [(ngModel)]="cardType" class="input-field">
            <option value="Project">Project</option>
            <option value="StudyTogether">Study Together</option>
          </select>
        </div>
        <div>
          <label class="label">People Needed</label>
          <input type="number" [(ngModel)]="peopleNeeded" class="input-field" min="2" max="20">
        </div>
      </div>

      <div>
        <label class="label">College Filter <span class="normal-case font-normal" style="color:var(--text-tertiary)">(optional — restricts visibility)</span></label>
        <input [(ngModel)]="collegeFilter" class="input-field" placeholder="e.g. IIT Delhi — leave blank for all">
      </div>

      <div>
        <label class="label">Skill Tags <span class="normal-case font-normal" style="color:var(--text-tertiary)">(comma separated)</span></label>
        <input [(ngModel)]="skillTagsInput" class="input-field" placeholder="React, Node.js, TypeScript, Python">
        @if (skillTagsInput) {
          <div class="flex flex-wrap gap-2 mt-3">
            @for (tag of tagsPreview(); track tag) {
              <span class="skill-tag">{{ tag }}</span>
            }
          </div>
        }
      </div>

      @if (error()) {
        <div class="px-4 py-3 rounded-xl text-sm" style="background:rgba(255,59,48,0.08);color:#ff3b30;border:1px solid rgba(255,59,48,0.15)">
          {{ error() }}
        </div>
      }

      <button (click)="submit()" [disabled]="loading()" class="btn btn-primary w-full py-3 text-base">
        @if (loading()) { <span class="spinner"></span> }
        Publish Card
        <mat-icon class="!text-lg">publish</mat-icon>
      </button>
    </div>
  </div>
</div>`
})
export class CreateCard {
  private cardSvc = inject(CardService);
  private router  = inject(Router);

  title          = '';
  description    = '';
  cardType       = 'Project';
  peopleNeeded   = 2;
  collegeFilter  = '';
  skillTagsInput = '';
  loading        = signal(false);
  error          = signal('');

  tagsPreview() {
    return this.skillTagsInput.split(',').map(t => t.trim()).filter(Boolean);
  }

  submit() {
    if (!this.title || !this.description) { this.error.set('Title and description are required.'); return; }
    this.loading.set(true); this.error.set('');

    const tags = this.skillTagsInput.split(',').map(t => t.trim()).filter(Boolean);

    this.cardSvc.create({
      title: this.title,
      description: this.description,
      cardType: this.cardType,
      peopleNeeded: this.peopleNeeded,
      collegeFilter: this.collegeFilter || undefined,
      skillTags: tags
    }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: e => { this.error.set(e.error?.message ?? 'Error creating card'); this.loading.set(false); }
    });
  }
}
