import { Component, HostListener, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { LucideAngularModule, Menu, X, Download } from 'lucide-angular';
import { PortfolioDataService } from '../../services/portfolio-data.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, NgClass, LucideAngularModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements AfterViewInit, OnDestroy {
  readonly MenuIcon = Menu;
  readonly XIcon = X;
  readonly DownloadIcon = Download;

  isScrolled = false;
  isMobileMenuOpen = false;
  activeSection = '';
  private sectionObserver?: IntersectionObserver;

  readonly navLinks = [
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Experience', href: '#experience' },
    { label: 'Projects', href: '#projects' },
    { label: 'Contact', href: '#contact' },
  ];

  constructor(public data: PortfolioDataService) {}

  ngAfterViewInit() {
    if (typeof IntersectionObserver === 'undefined') return;
    const sectionIds = ['about', 'skills', 'experience', 'projects', 'certifications', 'contact'];
    this.sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.id;
          this.activeSection = id === 'certifications' ? '#projects' : `#${id}`;
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) this.sectionObserver?.observe(el);
    });
  }

  ngOnDestroy() {
    this.sectionObserver?.disconnect();
  }

  @HostListener('window:scroll')
  onScroll() {
    this.isScrolled = window.scrollY > 20;
    if (window.scrollY < 160) {
      this.activeSection = '';
    }
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.isMobileMenuOpen) {
      this.closeMobileMenu();
    }
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
  }

  scrollTo(href: string) {
    this.closeMobileMenu();
    const el = document.querySelector<HTMLElement>(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      if (href === '#main-content') {
        el.focus({ preventScroll: true });
      }
    }
  }
}
