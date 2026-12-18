import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../services/chat.service';
import { PortfolioDataService } from '../../services/portfolio-data.service';
import { ChatMessage } from '../../models/portfolio.models';

@Component({
  selector: 'section[appChatbot]',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.css',
})
export class ChatbotComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('inputField') inputField!: ElementRef;

  userInput = '';
  activeQuestion = '';
  messages: ChatMessage[] = [];
  isLoading = false;
  private shouldScrollToBottom = false;

  readonly topicTags = [
    'Overview',
    'Prompt Eng',
    'Angular',
    'Project',
    'Credentials',
    'Notice',
    'Stack',
    'Contact',
  ];

  constructor(
    public chatService: ChatService,
    public data: PortfolioDataService
  ) {}

  ngOnInit() {
    this.addWelcomeMessage();
  }

  ngAfterViewChecked() {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  private addWelcomeMessage() {
    this.messages.push({
      role: 'assistant',
      content:
        'Ask about Arun Arivalagan’s Angular 15–21 work at TCS, AWS SAA-C03 and Anthropic certifications, RAG architecture, or 90-day notice period.',
      timestamp: new Date(),
      sources: ['profile', 'experience'],
    });
  }

  clearConversation() {
    this.messages = [];
    this.activeQuestion = '';
    this.addWelcomeMessage();
  }

  askSuggestedQuestion(question: string) {
    this.activeQuestion = question;
    this.userInput = question;
    this.sendMessage();
  }

  sendMessage() {
    const question = this.userInput.trim();
    if (!question || this.isLoading) return;

    this.activeQuestion = question;
    this.messages.push({
      role: 'user',
      content: question,
      timestamp: new Date(),
    });

    this.userInput = '';
    this.isLoading = true;
    this.shouldScrollToBottom = true;

    const loadingMsg: ChatMessage = {
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isLoading: true,
    };
    this.messages.push(loadingMsg);

    const historyForApi = this.messages.filter(m => !m.isLoading).slice(0, -1);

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
      },
      error: (err) => {
        const idx = this.messages.indexOf(loadingMsg);
        if (idx !== -1) {
          this.messages[idx] = {
            role: 'assistant',
            content: err.message || 'Unable to reach the edge worker right now. Try again shortly.',
            timestamp: new Date(),
            isError: true,
          };
        }
        this.isLoading = false;
        this.shouldScrollToBottom = true;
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
    } catch {}
  }

  trackByIndex(index: number) {
    return index;
  }
}
