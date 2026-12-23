import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  AfterViewChecked,
  HostListener,
} from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  LucideAngularModule,
  MessageCircle,
  X,
  Send,
  Trash2,
  Bot,
  User,
  RotateCcw,
} from 'lucide-angular';
import { ChatService } from '../../services/chat.service';
import { PortfolioDataService } from '../../services/portfolio-data.service';
import { ChatMessage } from '../../models/portfolio.models';

const CHAT_STORAGE_KEY = 'arun_portfolio_chat_v1';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, NgClass, FormsModule, LucideAngularModule],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.css',
})
export class ChatbotComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesContainer') messagesContainer?: ElementRef<HTMLDivElement>;
  @ViewChild('inputField') inputField?: ElementRef<HTMLTextAreaElement>;
  @ViewChild('launcherBtn') launcherBtn?: ElementRef<HTMLButtonElement>;

  readonly MessageCircleIcon = MessageCircle;
  readonly XIcon = X;
  readonly SendIcon = Send;
  readonly Trash2Icon = Trash2;
  readonly BotIcon = Bot;
  readonly UserIcon = User;
  readonly RotateCcwIcon = RotateCcw;

  readonly maxChars = 500;
  isOpen = false;
  userInput = '';
  messages: ChatMessage[] = [];
  isLoading = false;
  showPromptsAfterReply = false;
  clearedBackup: ChatMessage[] | null = null;
  private clearUndoTimer?: ReturnType<typeof setTimeout>;
  private shouldScrollToBottom = false;
  private openSub?: Subscription;
  private isScrollLocked = false;
  private prevBodyOverflow = '';
  private prevHtmlOverflow = '';

  constructor(
    public chatService: ChatService,
    public data: PortfolioDataService
  ) {}

  ngOnInit() {
    this.restoreConversation();
    this.openSub = this.chatService.openChat$.subscribe(() => {
      this.openChat();
    });
  }

  ngOnDestroy() {
    this.openSub?.unsubscribe();
    if (this.clearUndoTimer) clearTimeout(this.clearUndoTimer);
    this.unlockPageScroll();
  }

  ngAfterViewChecked() {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.isOpen) {
      this.closeChat();
    }
  }

  private lockPageScroll() {
    if (this.isScrollLocked || typeof document === 'undefined') return;
    this.prevHtmlOverflow = document.documentElement.style.overflow;
    this.prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    this.isScrollLocked = true;
  }

  private unlockPageScroll() {
    if (!this.isScrollLocked || typeof document === 'undefined') return;
    document.documentElement.style.overflow = this.prevHtmlOverflow;
    document.body.style.overflow = this.prevBodyOverflow;
    this.isScrollLocked = false;
  }

  private createWelcomeMessage(): ChatMessage {
    return {
      role: 'assistant',
      content: `Hi! I'm Arun's AI portfolio assistant. Ask me about his Angular experience, skills, projects, certifications, 90-day notice period, or how to reach him.`,
      timestamp: new Date(),
    };
  }

  private restoreConversation() {
    try {
      const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<{
          role: 'user' | 'assistant' | 'system';
          content: string;
          timestamp: string;
          sources?: string[];
          isError?: boolean;
          retryText?: string;
        }>;
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.messages = parsed.map((m) => ({
            ...m,
            timestamp: new Date(m.timestamp),
          }));
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    this.messages = [this.createWelcomeMessage()];
  }

  private persistConversation() {
    try {
      const toSave = this.messages.filter((m) => !m.isLoading).slice(-30);
      sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // ignore storage quota errors
    }
  }

  openChat() {
    if (!this.isOpen) {
      this.isOpen = true;
      this.lockPageScroll();
      this.shouldScrollToBottom = true;
    }
    setTimeout(() => this.inputField?.nativeElement.focus(), 80);
  }

  toggleChat() {
    if (this.isOpen) {
      this.closeChat();
    } else {
      this.openChat();
    }
  }

  closeChat() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.unlockPageScroll();
    setTimeout(() => this.launcherBtn?.nativeElement.focus(), 0);
  }

  clearConversation() {
    if (this.messages.length <= 1) return;
    this.clearedBackup = [...this.messages];
    this.messages = [this.createWelcomeMessage()];
    this.showPromptsAfterReply = false;
    this.persistConversation();
    if (this.clearUndoTimer) clearTimeout(this.clearUndoTimer);
    this.clearUndoTimer = setTimeout(() => {
      this.clearedBackup = null;
    }, 6000);
  }

  undoClear() {
    if (!this.clearedBackup) return;
    this.messages = this.clearedBackup;
    this.clearedBackup = null;
    if (this.clearUndoTimer) clearTimeout(this.clearUndoTimer);
    this.persistConversation();
    this.shouldScrollToBottom = true;
  }

  askSuggestedQuestion(question: string) {
    this.showPromptsAfterReply = false;
    this.userInput = question;
    this.sendMessage();
  }

  retryMessage(msg: ChatMessage) {
    if (!msg.retryText || this.isLoading) return;
    const text = msg.retryText;
    this.userInput = text;
    this.sendMessage();
  }

  getSourceAnchor(source: string): string | null {
    const s = source.toLowerCase();
    if (s.includes('experience') || s.includes('tcs') || s.includes('role')) return '#experience';
    if (s.includes('skill') || s.includes('tech')) return '#skills';
    if (s.includes('project') || s.includes('ecm') || s.includes('portfolio')) return '#projects';
    if (s.includes('cert')) return '#certifications';
    if (s.includes('contact') || s.includes('availab') || s.includes('notice')) return '#contact';
    if (s.includes('about') || s.includes('profile') || s.includes('edu')) return '#about';
    return null;
  }

  jumpToSection(anchor: string) {
    this.isOpen = false;
    this.unlockPageScroll();
    setTimeout(() => {
      const el = document.querySelector<HTMLElement>(anchor);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 0);
  }

  autoResizeInput() {
    const el = this.inputField?.nativeElement;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }

  private resetInputHeight() {
    const el = this.inputField?.nativeElement;
    if (!el) return;
    el.style.height = '';
  }

  sendMessage() {
    const question = this.userInput.trim();
    if (!question || this.isLoading) return;

    this.clearedBackup = null;
    this.messages.push({
      role: 'user',
      content: question,
      timestamp: new Date(),
    });

    this.userInput = '';
    this.resetInputHeight();
    this.isLoading = true;
    this.shouldScrollToBottom = true;

    const loadingMsg: ChatMessage = {
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isLoading: true,
    };
    this.messages.push(loadingMsg);

    const historyForApi = this.messages.filter((m) => !m.isLoading && !m.isError).slice(0, -1);

    this.chatService.sendMessage(question, historyForApi).subscribe({
      next: (response) => {
        const idx = this.messages.indexOf(loadingMsg);
        if (idx !== -1) {
          this.messages[idx] = {
            role: 'assistant',
            content: response.answer,
            timestamp: new Date(),
            sources: response.sources,
          };
        }
        this.isLoading = false;
        this.shouldScrollToBottom = true;
        this.persistConversation();
      },
      error: (err) => {
        const idx = this.messages.indexOf(loadingMsg);
        if (idx !== -1) {
          this.messages[idx] = {
            role: 'assistant',
            content: err.message || 'Something went wrong. Please try again.',
            timestamp: new Date(),
            isError: true,
            retryText: question,
          };
        }
        this.isLoading = false;
        this.shouldScrollToBottom = true;
        this.persistConversation();
      },
    });
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  private scrollToBottom() {
    try {
      const container = this.messagesContainer?.nativeElement;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    } catch {
      // ignore scroll errors
    }
  }

  trackByIndex(index: number) {
    return index;
  }
}
