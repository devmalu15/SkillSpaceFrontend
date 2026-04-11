import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService, API_URL } from '../../services/api.service';
import { AuthResponse } from '../../models';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css']
})
export class AuthComponent implements OnInit {
  isLogin = true;
  showPassword = false;
  loading = false;
  error = '';

  email = '';
  password = '';
  fullName = '';

  constructor(
    private auth: AuthService,
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

 
ngOnInit(): void {
  const params = this.route.snapshot.queryParams;

  // 1. If Google redirected here with a token, log in immediately
  if (params['token']) {
    this.auth.login({
      token: params['token'],
      email: params['email'] || '',
      userId: params['userId'] || '',
      fullName: params['fullName'] || '',
      expiry: ''
    });
    this.router.navigate(['/dashboard']);
    return; // Stop further execution
  }

  // 2. Otherwise handle normal login/register toggle
  this.route.queryParams.subscribe(p => {
    if (p['mode'] === 'register') this.isLogin = false;
    if (p['mode'] === 'login') this.isLogin = true;
  });
}

  async handleSubmit(): Promise<void> {
    if (!this.email || !this.password || (!this.isLogin && !this.fullName)) {
      this.error = 'Please fill in all fields';
      return;
    }
    this.loading = true;
    this.error = '';
    try {
      const endpoint = this.isLogin ? '/api/auth/login' : '/api/auth/register';
      const payload = this.isLogin
        ? { email: this.email, password: this.password }
        : { email: this.email, password: this.password, fullName: this.fullName };

      await new Promise<void>((resolve, reject) => {
        this.api.post<AuthResponse>(endpoint, payload).subscribe({
          next: (data) => { this.auth.login(data); resolve(); },
          error: (err) => reject(err)
        });
      });
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.error = err?.error?.message || 'Authentication failed. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  handleGoogleLogin(): void {
    window.location.href = `${API_URL}/api/auth/google-login`;
  }

  setTab(login: boolean): void {
    this.isLogin = login;
    this.error = '';
  }
}
