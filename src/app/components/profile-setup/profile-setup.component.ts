import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-profile-setup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile-setup.component.html',
  styleUrls: ['./profile-setup.component.css']
})
export class ProfileSetupComponent {
  loading = false;
  error = '';

  form = {
    fullName: this.auth.user()?.fullName || '',
    collegeName: '',
    department: '',
    gradYear: new Date().getFullYear() + 2,
    bio: '',
    phoneNumber: '',
    linkedInUrl: '',
    gitHubUrl: '',
    skills: [] as string[]
  };

  skillsInput = '';

  constructor(private auth: AuthService, private api: ApiService, private router: Router) {}

  async handleSubmit(): Promise<void> {
    if (!this.form.fullName || !this.form.collegeName || !this.skillsInput) {
      this.error = 'Please fill in the required fields (Name, College, and Skills)';
      return;
    }
    this.loading = true;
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
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to save profile. Please try again.';
    } finally {
      this.loading = false;
    }
  }
}
