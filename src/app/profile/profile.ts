import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, Router } from '@angular/router';
import { ProfileService } from '../core/profile.service';
import { AuthService } from '../core/auth.service';
import { UpdateProfileRequest } from '../models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class="min-h-screen page-content bg-glow-green-corner">
  <div class="max-w-xl mx-auto px-4 md:px-6 py-6">

    <!-- Header -->
    <div class="flex items-center gap-3 mb-6">
      <a routerLink="/dashboard" class="btn btn-ghost py-2 px-3">
        <mat-icon class="!text-base">arrow_back</mat-icon>
      </a>
      <div>
        <h1 class="font-display text-2xl font-bold" style="color:var(--text-primary)">My Profile</h1>
        <p class="text-xs mt-0.5" style="color:var(--text-tertiary)">Your info shown to others on your cards</p>
      </div>
      <div class="flex-1"></div>
      <button (click)="logout()" class="btn btn-ghost py-2 px-3" style="color:#ff3b30;border-color:rgba(255,59,48,0.2)">
        <mat-icon class="!text-base">logout</mat-icon>
        <span class="hidden sm:inline text-sm">Logout</span>
      </button>
    </div>

    <!-- Avatar row -->
    <div class="flex items-center gap-4 mb-6 p-4 rounded-2xl" style="background:var(--surface-1);border:1px solid var(--border)">
      <div class="w-14 h-14 rounded-full flex items-center justify-center font-display font-bold text-xl flex-shrink-0"
        style="background:linear-gradient(135deg,rgba(0,255,135,0.15),rgba(0,137,123,0.1));color:var(--green-mid);border:2px solid rgba(0,200,83,0.2)">
        {{ (form.fullName || authService.fullName || '?')?.charAt(0)?.toUpperCase() }}
      </div>
      <div>
        <p class="font-semibold" style="color:var(--text-primary)">{{ form.fullName || authService.fullName || 'Your Name' }}</p>
        <p class="text-xs" style="color:var(--text-tertiary)">{{ authService.email }}</p>
      </div>
    </div>

    <div class="card" style="padding:28px">
      <div class="space-y-4">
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
            <input [(ngModel)]="form.department" class="input-field" placeholder="e.g. Computer Science">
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
          <textarea [(ngModel)]="form.bio" class="input-field resize-none" style="height:80px"
            placeholder="Tell others about yourself..."></textarea>
        </div>

        <div class="divider"></div>

        <div>
          <label class="label">LinkedIn URL</label>
          <input [(ngModel)]="form.linkedInUrl" class="input-field" placeholder="https://linkedin.com/in/...">
        </div>
        <div>
          <label class="label">GitHub URL</label>
          <input [(ngModel)]="form.gitHubUrl" class="input-field" placeholder="https://github.com/...">
        </div>

        <div>
          <label class="label">Skills <span class="normal-case font-normal" style="color:var(--text-tertiary)">(comma separated)</span></label>
          <input [(ngModel)]="skillsInput" class="input-field" placeholder="React, Node.js, Python, C++">
          @if (skillsInput) {
            <div class="flex flex-wrap gap-2 mt-3">
              @for (s of skillsPreview(); track s) {
                <span class="skill-tag">{{ s }}</span>
              }
            </div>
          }
        </div>

        @if (success()) {
          <div class="px-4 py-3 rounded-xl text-sm" style="background:rgba(0,200,83,0.08);color:var(--green-mid);border:1px solid rgba(0,200,83,0.15)">
            ✓ Profile saved successfully!
          </div>
        }
        @if (error()) {
          <div class="px-4 py-3 rounded-xl text-sm" style="background:rgba(255,59,48,0.08);color:#ff3b30;border:1px solid rgba(255,59,48,0.15)">
            {{ error() }}
          </div>
        }

        <button (click)="save()" [disabled]="loading()" class="btn btn-primary w-full py-3">
          @if (loading()) { <span class="spinner"></span> }
          Save Profile
        </button>
      </div>
    </div>
  </div>
</div>`
})
export class Profile implements OnInit {
  private profileSvc = inject(ProfileService);
  authService = inject(AuthService);
  private router = inject(Router);

  form: Partial<UpdateProfileRequest> = {
    fullName: '', collegeName: '', department: '', bio: '',
    phoneNumber: '', linkedInUrl: '', gitHubUrl: '', skills: []
  };
  skillsInput = '';
  loading     = signal(false);
  success     = signal(false);
  error       = signal('');

  skillsPreview() {
    return this.skillsInput.split(',').map(s => s.trim()).filter(Boolean);
  }

  ngOnInit() {
    this.profileSvc.getMyProfile().subscribe({
      next: p => {
        this.form = {
          fullName: p.fullName, collegeName: p.collegeName, department: p.department,
          gradYear: p.gradYear, bio: p.bio, phoneNumber: p.phoneNumber,
          linkedInUrl: p.linkedInUrl, gitHubUrl: p.gitHubUrl, skills: p.skills
        };
        this.skillsInput = p.skills?.join(', ') ?? '';
      },
      error: () => {}
    });
  }

  save() {
    if (!this.form.fullName) { this.error.set('Full name is required.'); return; }
    this.loading.set(true); this.success.set(false); this.error.set('');

    const skills = this.skillsInput.split(',').map(s => s.trim()).filter(Boolean);

    this.profileSvc.updateProfile({ ...this.form as UpdateProfileRequest, skills }).subscribe({
      next: () => { this.success.set(true); this.loading.set(false); },
      error: e => { this.error.set(e.error?.message ?? 'Error saving profile'); this.loading.set(false); }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/landing']);
  }
}
