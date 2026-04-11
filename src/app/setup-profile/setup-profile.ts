import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ProfileService } from '../core/profile.service';
import { UpdateProfileRequest } from '../models/models';

@Component({
  selector: 'app-setup-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class="min-h-screen flex items-center justify-center px-5 py-12 bg-glow-green-corner">
  <div class="w-full max-w-lg animate-scale-in">

    <!-- Header -->
    <div class="text-center mb-8">
      <div class="inline-flex w-12 h-12 rounded-2xl items-center justify-center mb-4"
        style="background:rgba(0,200,83,0.1);border:1px solid rgba(0,200,83,0.2)">
        <mat-icon style="color:var(--green-mid)">person_add</mat-icon>
      </div>
      <h1 class="font-display text-3xl font-bold mb-2" style="color:var(--text-primary)">Set up your profile</h1>
      <p class="text-sm" style="color:var(--text-secondary)">
        Help others find and connect with you. This info appears on your cards.
      </p>
    </div>

    <div class="card" style="padding:32px">
      <!-- Step indicator -->
      <div class="flex items-center gap-2 mb-6">
        @for (s of steps; track s; let i = $index) {
          <div class="h-1 flex-1 rounded-full transition-all duration-500"
            [style]="i <= currentStep() ? 'background:linear-gradient(90deg,var(--green-start),var(--green-mid))' : 'background:var(--surface-3)'">
          </div>
        }
      </div>

      <!-- Step 1: Basic info -->
      @if (currentStep() === 0) {
        <div class="space-y-4 animate-fade-up">
          <div>
            <label class="label">Full Name *</label>
            <input [(ngModel)]="form.fullName" class="input-field" placeholder="Your full name">
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">College</label>
              <input [(ngModel)]="form.collegeName" class="input-field" placeholder="e.g. IIT Delhi">
            </div>
            <div>
              <label class="label">Department</label>
              <input [(ngModel)]="form.department" class="input-field" placeholder="e.g. CS">
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">Graduation Year</label>
              <input type="number" [(ngModel)]="form.gradYear" class="input-field" placeholder="2026">
            </div>
            <div>
              <label class="label">Phone</label>
              <input [(ngModel)]="form.phoneNumber" class="input-field" placeholder="+91 99999 00000">
            </div>
          </div>
          <div>
            <label class="label">Bio</label>
            <textarea [(ngModel)]="form.bio" class="input-field resize-none" rows="3"
              placeholder="Tell others about yourself, what you're into, what you're building..."></textarea>
          </div>
        </div>
      }

      <!-- Step 2: Skills & Links -->
      @if (currentStep() === 1) {
        <div class="space-y-4 animate-fade-up">
          <div>
            <label class="label">Skills <span class="normal-case font-normal" style="color:var(--text-tertiary)">(comma separated)</span></label>
            <input [(ngModel)]="skillsInput" class="input-field" placeholder="React, Python, Node.js, TypeScript...">
            @if (skillsInput) {
              <div class="flex flex-wrap gap-2 mt-3">
                @for (s of skillsPreview(); track s) {
                  <span class="skill-tag">{{ s }}</span>
                }
              </div>
            }
          </div>
          <div>
            <label class="label">LinkedIn</label>
            <input [(ngModel)]="form.linkedInUrl" class="input-field" placeholder="https://linkedin.com/in/...">
          </div>
          <div>
            <label class="label">GitHub</label>
            <input [(ngModel)]="form.gitHubUrl" class="input-field" placeholder="https://github.com/...">
          </div>

          <div class="rounded-xl p-4" style="background:rgba(0,200,83,0.05);border:1px solid rgba(0,200,83,0.12)">
            <p class="text-xs font-semibold mb-1" style="color:var(--green-mid)">Almost there!</p>
            <p class="text-xs" style="color:var(--text-secondary)">You can always update your profile later from the dashboard.</p>
          </div>
        </div>
      }

      @if (error()) {
        <div class="mt-4 px-4 py-3 rounded-xl text-sm" style="background:rgba(255,59,48,0.08);color:#ff3b30;border:1px solid rgba(255,59,48,0.15)">
          {{ error() }}
        </div>
      }

      <!-- Actions -->
      <div class="flex gap-3 mt-6">
        @if (currentStep() > 0) {
          <button (click)="currentStep.set(currentStep() - 1)" class="btn btn-ghost py-3 px-5">
            <mat-icon class="!text-base">arrow_back</mat-icon>
            Back
          </button>
        }
        @if (currentStep() < steps.length - 1) {
          <button (click)="nextStep()" class="btn btn-primary flex-1 py-3">
            Continue
            <mat-icon class="!text-base">arrow_forward</mat-icon>
          </button>
        } @else {
          <button (click)="save()" [disabled]="loading()" class="btn btn-primary flex-1 py-3">
            @if (loading()) { <span class="spinner"></span> }
            Complete Profile
            <mat-icon class="!text-base">check</mat-icon>
          </button>
        }
      </div>

      <button (click)="skip()" class="w-full mt-3 text-sm text-center py-2 transition-colors"
        style="color:var(--text-tertiary)" [style.cursor]="'pointer'">
        Skip for now
      </button>
    </div>
  </div>
</div>`
})
export class SetupProfile implements OnInit {
  private profileSvc = inject(ProfileService);
  private router = inject(Router);

  steps = [0, 1];
  currentStep = signal(0);
  loading = signal(false);
  error = signal('');

  form: Partial<UpdateProfileRequest> = {
    fullName: '', collegeName: '', department: '',
    bio: '', phoneNumber: '', linkedInUrl: '', gitHubUrl: '', skills: []
  };
  skillsInput = '';

  skillsPreview() {
    return this.skillsInput.split(',').map(s => s.trim()).filter(Boolean);
  }

  ngOnInit() {
    this.profileSvc.getMyProfile().subscribe({
      next: p => {
        if (p?.fullName) {
          // Profile already exists, skip setup
          this.router.navigate(['/dashboard']);
        }
      },
      error: () => {} // New user, no profile yet
    });
  }

  nextStep() {
    if (this.currentStep() === 0 && !this.form.fullName) {
      this.error.set('Please enter your full name.');
      return;
    }
    this.error.set('');
    this.currentStep.update(v => v + 1);
  }

  save() {
    if (!this.form.fullName) { this.error.set('Full name is required.'); return; }
    this.loading.set(true);
    const skills = this.skillsInput.split(',').map(s => s.trim()).filter(Boolean);
    this.profileSvc.updateProfile({ ...this.form as UpdateProfileRequest, skills }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: e => { this.error.set(e.error?.message ?? 'Error saving profile'); this.loading.set(false); }
    });
  }

  skip() {
    this.router.navigate(['/dashboard']);
  }
}
