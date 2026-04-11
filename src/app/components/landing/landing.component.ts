import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent {
  currentYear = new Date().getFullYear();

  features = [
    {
      title: 'Instant Cards',
      desc: 'Create project or study cards in seconds. Tag your skills and find exactly who you need.',
      iconType: 'zap'
    },
    {
      title: 'Smart Matching',
      desc: 'Filter by college, department, or specific skills. No more searching in the dark.',
      iconType: 'users'
    },
    {
      title: 'Secure Pings',
      desc: 'Connect safely. Express interest with a ping, and only share details once accepted.',
      iconType: 'shield'
    }
  ];
}
