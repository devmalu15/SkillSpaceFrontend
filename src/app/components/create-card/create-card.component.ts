import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-create-card',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './create-card.component.html',
  styleUrls: ['./create-card.component.css']
})
export class CreateCardComponent {
  loading = false;
  error = '';

  form = {
    title: '',
    description: '',
    cardType: 'Project',
    peopleNeeded: 2,
    collegeFilter: ''
  };
  skillsInput = '';

  constructor(private api: ApiService, private router: Router) {}

  setCardType(type: string): void { this.form.cardType = type; }

  async handleSubmit(): Promise<void> {
    if (!this.form.title || !this.form.description || !this.skillsInput) {
      this.error = 'Please fill in the required fields';
      return;
    }
    this.loading = true;
    this.error = '';
    try {
      const skillTags = this.skillsInput.split(',').map(s => s.trim()).filter(Boolean);
      await new Promise<void>((resolve, reject) => {
        this.api.post('/api/cards', { ...this.form, skillTags }).subscribe({
          next: () => resolve(),
          error: (e) => reject(e)
        });
      });
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to create card';
    } finally {
      this.loading = false;
    }
  }
}
