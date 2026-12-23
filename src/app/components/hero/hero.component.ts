import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { A11yModule } from '@angular/cdk/a11y';
import {
  LucideAngularModule,
  Download,
  Github,
  Linkedin,
  Mail,
  ChevronDown,
  Code2,
  Copy,
  Check,
  ExternalLink,
  X,
  MessageCircle,
  ArrowDown,
} from 'lucide-angular';
import { PortfolioDataService } from '../../services/portfolio-data.service';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, NgClass, A11yModule, LucideAngularModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent {
  @ViewChild('contactTrigger') contactTrigger?: ElementRef<HTMLButtonElement>;

  readonly DownloadIcon = Download;
  readonly GithubIcon = Github;
  readonly LinkedinIcon = Linkedin;
  readonly MailIcon = Mail;
  readonly ChevronDownIcon = ChevronDown;
  readonly Code2Icon = Code2;
  readonly CopyIcon = Copy;
  readonly CheckIcon = Check;
  readonly ExternalLinkIcon = ExternalLink;
  readonly XIcon = X;
  readonly MessageCircleIcon = MessageCircle;
  readonly ArrowDownIcon = ArrowDown;

  isContactModalOpen = false;
  copied = false;
  copyError = '';
  readonly coreStack = ['Angular', 'TypeScript', 'RxJS', 'REST APIs', 'Prompt Engineering'];

  constructor(
    public data: PortfolioDataService,
    private chatService: ChatService
  ) {}

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.isContactModalOpen) {
      this.closeContactModal();
    }
  }

  openContactModal() {
    this.isContactModalOpen = true;
    this.copied = false;
    this.copyError = '';
  }

  closeContactModal() {
    if (!this.isContactModalOpen) return;
    this.isContactModalOpen = false;
    setTimeout(() => this.contactTrigger?.nativeElement.focus(), 0);
  }

  openAssistant() {
    this.chatService.requestOpenChat();
  }

  async copyEmail() {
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
      this.copyError = 'Copy failed — select the email address above to copy manually.';
    }
  }

  openGmail() {
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(this.data.profile.email)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  scrollToContact() {
    this.closeContactModal();
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  }

  scrollToAbout() {
    document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
  }
}
