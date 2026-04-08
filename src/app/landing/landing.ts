import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class='min-h-screen'>
  <!-- Nav -->
  <nav class='sticky top-0 z-50 liquid-glass border-b border-white/30 px-6 py-4 flex items-center justify-between'>
    <div class='flex items-center gap-2'>
      <div class='p-2 rounded-xl bg-blue-600 text-white'><mat-icon>hub</mat-icon></div>
      <span class='text-xl font-extrabold font-display text-slate-900'>SkillSpace</span>
    </div>
    <div class='flex gap-3'>
      <a routerLink='/auth' class='btn btn-glass py-2 px-4 text-sm'>Log In</a>
      <a routerLink='/auth' class='btn btn-primary py-2 px-4 text-sm'>Sign Up Free</a>
    </div>
  </nav>

  <!-- Hero -->
  <section class='flex flex-col items-center justify-center text-center px-6 py-28 relative overflow-hidden'>
    <div class='absolute inset-0 -z-10 overflow-hidden'>
      <div class='absolute top-1/4 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl'></div>
      <div class='absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-400/10 rounded-full blur-3xl'></div>
    </div>

    <span class='px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100 mb-6 animate-fade-in'>
      🎓 Built for College Students
    </span>

    <h1 class='text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 max-w-4xl animate-fade-in'>
      Find Your Next<br><span class='text-blue-600'>Team or Study Buddy</span>
    </h1>

    <p class='text-lg text-slate-500 max-w-2xl mb-10 leading-relaxed animate-fade-in'>
      Create cards for projects or study sessions, filter by college and skill tags,
      and ping teammates instantly.
    </p>

    <div class='flex flex-col sm:flex-row gap-4 animate-fade-in'>
      <a routerLink='/auth' class='btn btn-primary text-lg px-8 py-4'>
        Get Started <mat-icon>arrow_forward</mat-icon>
      </a>
      <a routerLink='/dashboard' class='btn btn-glass text-lg px-8 py-4'>
        Browse Cards <mat-icon>explore</mat-icon>
      </a>
    </div>
  </section>

  <!-- Features -->
  <section class='max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-8'>
    @for (f of features; track f.icon) {
      <div class='card border border-white/50 shadow text-center space-y-3'>
        <div class='inline-flex p-3 rounded-2xl bg-blue-50 text-blue-600 mx-auto'>
          <mat-icon class='!text-3xl'>{{ f.icon }}</mat-icon>
        </div>
        <h3 class='text-xl font-extrabold text-slate-900'>{{ f.title }}</h3>
        <p class='text-slate-500 text-sm leading-relaxed'>{{ f.desc }}</p>
      </div>
    }
  </section>

  <!-- CTA Banner -->
  <section class='max-w-4xl mx-auto px-6 py-16 text-center'>
    <div class='card border border-white/50 shadow-xl space-y-4'>
      <h2 class='text-3xl font-extrabold text-slate-900'>Ready to find your team?</h2>
      <p class='text-slate-500'>Join hundreds of students already collaborating on SkillSpace.</p>
      <a routerLink='/auth' class='btn btn-primary px-8 py-3 inline-flex'>
        Create Your Free Account <mat-icon>arrow_forward</mat-icon>
      </a>
    </div>
  </section>

  <footer class='text-center py-8 text-xs text-slate-400'>
    &copy; {{ year }} SkillSpace. Built for students, by students.
  </footer>
</div>`
})
export class Landing {
  year = new Date().getFullYear();
  features = [
    { icon: 'style',      title: 'Create Cards',       desc: 'Post project or study-together cards with skill tags and team size.' },
    { icon: 'filter_alt', title: 'Filter & Discover',  desc: 'Filter by college, skill tags, or card type to find the best match.' },
    { icon: 'campaign',   title: 'Ping to Connect',    desc: 'Express interest with a ping — owners accept or reject. Contacts shared on acceptance.' },
  ];
}
