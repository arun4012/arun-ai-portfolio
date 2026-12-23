import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Code2, Palette, Activity, Plug, Cloud, Sparkles } from 'lucide-angular';
import { PortfolioDataService } from '../../services/portfolio-data.service';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './skills.component.html',
  styleUrl: './skills.component.css',
})
export class SkillsComponent {
  iconMap: Record<string, any> = {};

  constructor(public data: PortfolioDataService) {
    this.iconMap = {
      'code-2': Code2,
      'palette': Palette,
      'activity': Activity,
      'plug': Plug,
      'cloud': Cloud,
      'sparkles': Sparkles,
    };
  }

  getLevelColor(level: string): string {
    switch (level) {
      case 'certified': return 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300';
      case 'learning': return 'bg-amber-500/10 border-amber-500/35 text-amber-300';
      case 'basic': return 'bg-slate-700/60 border-slate-600 text-slate-300';
      default: return '';
    }
  }

  getLevelBadgeText(level: string): string {
    switch (level) {
      case 'certified': return 'Certified';
      case 'learning': return 'Learning';
      case 'basic': return 'Basic';
      default: return '';
    }
  }
}
