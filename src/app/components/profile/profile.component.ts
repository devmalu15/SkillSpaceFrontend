import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { ProfileResponse } from '../../models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  loading = true;
  saving = false;
  success = false;
  error = '';

  form = {
    fullName: '',
    collegeName: '',
    department: '',
    gradYear: new Date().getFullYear(),
    bio: '',
    phoneNumber: '',
    linkedInUrl: '',
    gitHubUrl: '',
    skills: [] as string[]
  };

  skillsInput = '';
  private successTimer: any;

  constructor(private auth: AuthService, private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<ProfileResponse>('/api/profile').subscribe({
      next: (p) => {
        this.form = {
          fullName: p.fullName,
          collegeName: p.collegeName || '',
          department: p.department || '',
          gradYear: p.gradYear || new Date().getFullYear(),
          bio: p.bio || '',
          phoneNumber: p.phoneNumber || '',
          linkedInUrl: p.linkedInUrl || '',
          gitHubUrl: p.gitHubUrl || '',
          skills: p.skills || []
        };
        this.skillsInput = p.skills.join(', ');
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  async handleSubmit(): Promise<void> {
    if (!this.form.fullName) { this.error = 'Full name is required'; return; }
    this.saving = true;
    this.success = false;
    this.error = '';
    try {
      const skills = this.skillsInput.split(',').map(s => s.trim()).filter(Boolean);
      await new Promise<void>((resolve, reject) => {
        this.api.put('/api/profile', { ...this.form, skills }).subscribe({
          next: () => resolve(),
          error: (e) => reject(e)
        });
      });
      await this.auth.refreshProfile();
      this.success = true;
      clearTimeout(this.successTimer);
      this.successTimer = setTimeout(() => { this.success = false; }, 3000);
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to update profile';
    } finally {
      this.saving = false;
    }
  }
}
