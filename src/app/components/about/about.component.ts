import { Component } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { LucideAngularModule, MapPin, Building2, Calendar, GraduationCap, Target, Sparkles } from 'lucide-angular';
import { PortfolioDataService } from '../../services/portfolio-data.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, NgClass, LucideAngularModule],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
})
export class AboutComponent {
  readonly GraduationCapIcon = GraduationCap;

  readonly highlights: Array<{ icon: any; label: string; value: string; accent?: boolean }>;

  constructor(public data: PortfolioDataService) {
    this.highlights = [
      { icon: Building2, label: 'Company', value: this.data.profile.currentCompany },
      { icon: Calendar, label: 'Experience', value: `${this.data.profile.experienceYears} Years` },
      { icon: MapPin, label: 'Based in', value: `${this.data.profile.location} (TCS Chennai)` },
      { icon: Target, label: 'Specialization', value: this.data.profile.primarySpecialization },
      { icon: Sparkles, label: 'AI & Prompt Engineering', value: 'Claude Code, Guardrails & RAG Architecture', accent: true },
    ];
  }
}
