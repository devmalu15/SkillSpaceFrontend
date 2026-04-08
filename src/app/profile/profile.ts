import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { ProfileService } from '../core/profile.service';
import { UpdateProfileRequest } from '../models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class='min-h-screen max-w-2xl mx-auto px-6 py-8'>
  <div class='flex items-center gap-3 mb-8'>
    <a routerLink='/dashboard' class='btn btn-glass py-2 px-3'><mat-icon>arrow_back</mat-icon></a>
    <div>
      <h1 class='text-3xl font-extrabold text-slate-900'>My Profile</h1>
      <p class='text-sm text-slate-400'>Your info shown to others when they view your cards</p>
    </div>
  </div>

  <div class='card border border-white/50 shadow-2xl space-y-5'>
    <div class='grid grid-cols-2 gap-4'>
      <div class='col-span-2'>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Full Name *</label>
        <input [(ngModel)]='form.fullName' class='input-field' placeholder='Your full name'>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>College</label>
        <input [(ngModel)]='form.collegeName' class='input-field' placeholder='e.g. IIT Delhi'>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Department</label>
        <input [(ngModel)]='form.department' class='input-field' placeholder='e.g. Computer Science'>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Grad Year</label>
        <input type='number' [(ngModel)]='form.gradYear' class='input-field' placeholder='2026'>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Phone Number</label>
        <input [(ngModel)]='form.phoneNumber' class='input-field' placeholder='+91 99999 00000'>
      </div>
      <div class='col-span-2'>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Bio</label>
        <textarea [(ngModel)]='form.bio' class='input-field h-20 resize-none'
          placeholder='Tell others about yourself...'></textarea>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>LinkedIn URL</label>
        <input [(ngModel)]='form.linkedInUrl' class='input-field' placeholder='https://linkedin.com/in/...'>
      </div>
      <div>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>GitHub URL</label>
        <input [(ngModel)]='form.gitHubUrl' class='input-field' placeholder='https://github.com/...'>
      </div>
      <div class='col-span-2'>
        <label class='text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 block'>Skills <span class='normal-case font-normal'>(comma separated)</span></label>
        <input [(ngModel)]='skillsInput' class='input-field' placeholder='React, Node.js, Python, C++'>
      </div>
    </div>

    @if (success()) {
      <div class='p-3 rounded-xl bg-green-50 text-green-700 text-sm font-medium border border-green-100'>
        ✅ Profile saved successfully!
      </div>
    }
    @if (error()) {
      <div class='p-3 rounded-xl bg-red-50 text-red-600 text-sm font-medium border border-red-100'>{{ error() }}</div>
    }

    <button (click)='save()' [disabled]='loading()' class='btn btn-primary w-full py-3'>
      @if (loading()) { <span class='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin'></span> }
      Save Profile
    </button>
  </div>
</div>`
})
export class Profile implements OnInit {
  private profileSvc = inject(ProfileService);

  form: Partial<UpdateProfileRequest> = {
    fullName: '', collegeName: '', department: '', bio: '',
    phoneNumber: '', linkedInUrl: '', gitHubUrl: '', skills: []
  };
  skillsInput = '';
  loading     = signal(false);
  success     = signal(false);
  error       = signal('');

  ngOnInit() {
    this.profileSvc.getMyProfile().subscribe({
      next: p => {
        this.form = {
          fullName: p.fullName, collegeName: p.collegeName, department: p.department,
          gradYear: p.gradYear, bio: p.bio, phoneNumber: p.phoneNumber,
          linkedInUrl: p.linkedInUrl, gitHubUrl: p.gitHubUrl, skills: p.skills
        };
        this.skillsInput = p.skills.join(', ');
      },
      error: () => {} // Profile may not exist yet for new users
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
}
