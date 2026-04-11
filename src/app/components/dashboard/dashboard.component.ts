import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { CardResponse } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  activeTab: 'all' | 'mine' = 'all';
  cards: CardResponse[] = [];
  loading = true;

  filterCollege = '';
  filterSkill = '';
  filterType = '';
  sortBy = 'newest';

  private filterTimer: any;

  constructor(public auth: AuthService, private api: ApiService) {}

  ngOnInit(): void { this.loadCards(); }

  setTab(tab: 'all' | 'mine'): void {
    this.activeTab = tab;
    this.loadCards();
  }

  onFilterChange(): void {
    clearTimeout(this.filterTimer);
    this.filterTimer = setTimeout(() => this.loadCards(), 400);
  }

  loadCards(): void {
    this.loading = true;
    const endpoint = this.activeTab === 'mine' ? '/api/cards/mine' : '/api/cards';
    const params: Record<string, string> = {};
    if (this.activeTab === 'all') {
      if (this.filterCollege) params['college'] = this.filterCollege;
      if (this.filterSkill) params['skill'] = this.filterSkill;
      if (this.filterType) params['type'] = this.filterType;
      if (this.sortBy) params['sort'] = this.sortBy;
    }
    this.api.get<CardResponse[]>(endpoint, params).subscribe({
      next: (data) => { this.cards = data; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  handleDelete(id: number): void {
    if (!confirm('Are you sure you want to delete this card?')) return;
    this.api.delete(`/api/cards/${id}`).subscribe({
      next: () => { this.cards = this.cards.filter(c => c.id !== id); },
      error: () => alert('Failed to delete card')
    });
  }
}
