import { Component } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import {
  LucideAngularModule,
  Mail,
  Linkedin,
  Github,
  Download,
  MapPin,
  Clock,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-angular';
import { PortfolioDataService } from '../../services/portfolio-data.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, NgClass, LucideAngularModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent {
  readonly MailIcon = Mail;
  readonly LinkedinIcon = Linkedin;
  readonly GithubIcon = Github;
  readonly DownloadIcon = Download;
  readonly MapPinIcon = MapPin;
  readonly ClockIcon = Clock;
  readonly CopyIcon = Copy;
  readonly CheckIcon = Check;
  readonly ExternalLinkIcon = ExternalLink;

  copied = false;
  copyError = '';
  readonly contactLinks: Array<{
    icon: string;
    label: string;
    value: string;
    href: string;
    description: string;
  }>;

  constructor(public data: PortfolioDataService) {
    this.contactLinks = [
      {
        icon: 'mail',
        label: 'Email',
        value: this.data.profile.email,
        href: `mailto:${this.data.profile.email}`,
        description: 'Send me an email',
      },
      {
        icon: 'linkedin',
        label: 'LinkedIn',
        value: this.data.profile.linkedin.replace(/^https?:\/\//, ''),
        href: this.data.profile.linkedin,
        description: 'Connect professionally',
      },
      {
        icon: 'github',
        label: 'GitHub',
        value: this.data.profile.github.replace(/^https?:\/\//, ''),
        href: this.data.profile.github,
        description: 'View my code',
      },
    ];
  }

  async copyEmail(event?: MouseEvent) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.copyError = '';
    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(this.data.profile.email);
      this.copied = true;
      setTimeout(() => {
        this.copied = false;
      }, 2500);
    } catch {
      this.copied = false;
      this.copyError = 'Copy failed — please select the email address directly.';
    }
  }

  openGmail(event?: MouseEvent) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(this.data.profile.email)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
