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
<div class='min-h-screen flex items-center justify-center px-4 py-12'>
  <div class='w-full max-w-2xl card border border-white/50 shadow-2xl space-y-6'>
    <div class='flex items-center gap-3'>
      <a routerLink='/dashboard' class='btn btn-glass py-2 px-3'><mat-icon>arrow_back</mat-icon></a>
      <div>
        <h2 class='text-2xl font-extrabold text-slate-900'>Create a Card</h2>
        <p class='text-sm text-slate-400'>Post a project or study-together opportunity</p>
      </div>
    </div>

    <div class='space-y-4'>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Title *</label>
        <input [(ngModel)]='title' class='input-field' placeholder='e.g. Build a SaaS with React + Node'>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Description *</label>
        <textarea [(ngModel)]='description' class='input-field h-28 resize-none'
          placeholder='Describe your project or study goal...'></textarea>
      </div>
      <div class='grid grid-cols-2 gap-4'>
        <div>
          <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Type</label>
          <select [(ngModel)]='cardType' class='input-field'>
            <option value='Project'>Project</option>
            <option value='StudyTogether'>Study Together</option>
          </select>
        </div>
        <div>
          <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>People Needed</label>
          <input type='number' [(ngModel)]='peopleNeeded' class='input-field' min='2' max='20'>
        </div>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>College Filter <span class='normal-case font-normal'>(optional — restricts visibility)</span></label>
        <input [(ngModel)]='collegeFilter' class='input-field' placeholder='e.g. IIT Delhi — leave blank for all colleges'>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Skill Tags <span class='normal-case font-normal'>(comma separated)</span></label>
        <input [(ngModel)]='skillTagsInput' class='input-field' placeholder='React, Node.js, TypeScript, Python'>
      </div>
    </div>

    @if (error()) {
      <div class='p-3 rounded-xl bg-red-50 text-red-600 text-sm font-medium border border-red-100'>{{ error() }}</div>
    }

    <button (click)='submit()' [disabled]='loading()' class='btn btn-primary w-full py-3'>
      @if (loading()) {
        <span class='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin'></span>
      }
      Publish Card
    </button>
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
