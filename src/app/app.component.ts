// src/app/app.component.ts
import { Component, OnInit, inject } from '@angular/core'; // Added OnInit and inject
import { RouterOutlet, Router, ActivatedRoute } from '@angular/router'; // Added Router and ActivatedRoute
import { AuthService } from './services/auth.service'; // Added AuthService

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />'
})
export class AppComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  ngOnInit(): void {
    // Check URL parameters globally on app load
    this.route.queryParams.subscribe(params => {
      if (params['token']) {
        this.auth.login({
          token: params['token'],
          email: params['email'] || '',
          userId: params['userId'] || '',
          fullName: params['fullName'] || '',
          expiry: ''
        });
        
        // Clean the URL and move to dashboard
        this.router.navigate(['/dashboard'], { replaceUrl: true });
      }
    });
  }
}