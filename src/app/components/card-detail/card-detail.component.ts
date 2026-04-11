import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { CardResponse } from '../../models';

@Component({
  selector: 'app-card-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './card-detail.component.html',
  styleUrls: ['./card-detail.component.css']
})
export class CardDetailComponent implements OnInit {
  card: CardResponse | null = null;
  loading = true;
  pingLoading = false;
  pingSuccess = false;
  pingError = '';
  pingMessage = '';

  constructor(
    public auth: AuthService,
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.api.get<CardResponse>(`/api/cards/${id}`).subscribe({
      next: (data) => { this.card = data; this.loading = false; },
      error: () => { this.router.navigate(['/dashboard']); }
    });
  }

  goBack(): void { this.router.navigate(['/dashboard']); }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }

  get isOwner(): boolean {
    return this.auth.user()?.userId === this.card?.ownerId;
  }

  async handlePing(): Promise<void> {
    if (!this.pingMessage.trim()) return;
    this.pingLoading = true;
    this.pingError = '';
    try {
      const id = this.route.snapshot.paramMap.get('id');
      await new Promise<void>((resolve, reject) => {
        this.api.post('/api/pings', { cardId: Number(id), message: this.pingMessage }).subscribe({
          next: () => resolve(),
          error: (e) => reject(e)
        });
      });
      this.pingSuccess = true;
      this.pingMessage = '';
    } catch (err: any) {
      this.pingError = err?.error?.message || 'Failed to ping owner';
    } finally {
      this.pingLoading = false;
    }
  }
}
