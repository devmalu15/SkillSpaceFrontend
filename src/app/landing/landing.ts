import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class="min-h-screen bg-glow-green-corner">

  <!-- Nav -->
  <nav class="sticky top-0 z-50 glass border-b border-white/5 px-6 py-4">
    <div class="max-w-6xl mx-auto flex items-center justify-between">
      <a routerLink="/" class="font-display text-xl font-bold tracking-tight">
        <span class="text-green-gradient">S</span><span style="color:var(--text-primary)">kill</span><span class="text-green-gradient">S</span><span style="color:var(--text-primary)">pace</span>
      </a>
      <div class="flex items-center gap-3">
        <a routerLink="/auth" class="btn btn-ghost text-sm">Log In</a>
        <a routerLink="/auth" class="btn btn-primary text-sm">Get Started</a>
      </div>
    </div>
  </nav>

  <!-- Hero -->
  <section class="flex flex-col items-center justify-center text-center px-6 py-24 md:py-36 relative overflow-hidden">
    <!-- Ambient glow -->
    <div class="absolute inset-0 -z-10 pointer-events-none">
      <div class="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-green-mid/5 rounded-full blur-[100px]"></div>
    </div>

    <div class="animate-fade-up" style="animation-delay:0ms">
      <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-8"
        style="background:rgba(0,200,83,0.08);color:var(--green-mid);border:1px solid rgba(0,200,83,0.2)">
        <span style="width:6px;height:6px;border-radius:50%;background:var(--green-mid);display:inline-block;animation:pulse-dot 2s infinite"></span>
        Built for college students
      </span>
    </div>

    <h1 class="font-display text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-none animate-fade-up" style="animation-delay:80ms">
      Find your next<br>
      <span class="text-green-gradient">team or study buddy</span>
    </h1>

    <p class="text-base md:text-lg max-w-xl mb-10 leading-relaxed animate-fade-up" style="color:var(--text-secondary);animation-delay:160ms">
      Create cards for projects or study sessions, filter by college and skills,
      and connect with the right people instantly.
    </p>

    <div class="flex flex-col sm:flex-row gap-3 animate-fade-up" style="animation-delay:240ms">
      <a routerLink="/auth" class="btn btn-primary text-base px-8 py-3">
        Start for free
        <mat-icon class="!text-lg">arrow_forward</mat-icon>
      </a>
      <a routerLink="/dashboard" class="btn btn-ghost text-base px-8 py-3">
        Browse cards
      </a>
    </div>
  </section>

  <!-- Features -->
  <section class="max-w-5xl mx-auto px-6 py-16">
    <p class="label text-center mb-10">How it works</p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-5 stagger">
      @for (f of features; track f.icon) {
        <div class="card card-hover animate-fade-up" style="opacity:0">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
            style="background:rgba(0,200,83,0.1);border:1px solid rgba(0,200,83,0.15)">
            <mat-icon style="color:var(--green-mid);font-size:20px!important;width:20px!important;height:20px!important">{{ f.icon }}</mat-icon>
          </div>
          <h3 class="font-display font-bold text-lg mb-2" style="color:var(--text-primary)">{{ f.title }}</h3>
          <p class="text-sm leading-relaxed" style="color:var(--text-secondary)">{{ f.desc }}</p>
        </div>
      }
    </div>
  </section>

  <!-- CTA -->
  <section class="max-w-2xl mx-auto px-6 py-16 text-center">
    <div class="card" style="background:linear-gradient(135deg,rgba(0,200,83,0.06) 0%,rgba(0,137,123,0.04) 100%);border-color:rgba(0,200,83,0.15)">
      <h2 class="font-display text-3xl font-bold mb-3" style="color:var(--text-primary)">Ready to find your team?</h2>
      <p class="text-sm mb-6" style="color:var(--text-secondary)">Join students already collaborating on SkillSpace.</p>
      <a routerLink="/auth" class="btn btn-primary px-8 py-3">
        Create your free account
        <mat-icon class="!text-lg">arrow_forward</mat-icon>
      </a>
    </div>
  </section>

  <footer class="text-center py-10 text-xs" style="color:var(--text-tertiary)">
    &copy; {{ year }} SkillSpace &mdash; Built for students, by students.
  </footer>
</div>`
})
export class Landing {
  year = new Date().getFullYear();
  features = [
    { icon: 'style',      title: 'Create Cards',       desc: 'Post project or study-together cards with skill tags and team size preferences.' },
    { icon: 'filter_alt', title: 'Filter & Discover',  desc: 'Filter by college, skill tags, or card type to find your perfect match.' },
    { icon: 'campaign',   title: 'Ping to Connect',    desc: 'Express interest with a ping — owners accept or reject, contacts shared on acceptance.' },
  ];
}
