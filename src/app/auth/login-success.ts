import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login-success',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class="min-h-screen flex flex-col items-center justify-center gap-4" style="background:var(--surface-0)">
  <div class="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
    style="border-color:rgba(0,200,83,0.3);border-top-color:var(--green-mid)"></div>
  <p class="text-sm" style="color:var(--text-tertiary)">Signing you in...</p>
</div>`
})
export class LoginSuccess implements OnInit {
  private route  = inject(ActivatedRoute);
  private auth   = inject(AuthService);
  private router = inject(Router);

  ngOnInit() {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (token) {
      this.auth.loginWithToken(token);
      this.router.navigate(['/dashboard']);
    } else {
      this.router.navigate(['/auth']);
    }
  }
}
