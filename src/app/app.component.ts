import { AfterViewInit, Component } from '@angular/core';
import { NavbarComponent } from './components/navbar/navbar.component';
import { HeroComponent } from './components/hero/hero.component';
import { ChatbotComponent } from './components/chatbot/chatbot.component';
import { SkillsComponent } from './components/skills/skills.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { ExperienceComponent } from './components/experience/experience.component';
import { AboutComponent } from './components/about/about.component';
import { FooterComponent } from './components/footer/footer.component';

@Component({
  selector: 'body',
  standalone: true,
  imports: [
    NavbarComponent,
    HeroComponent,
    ChatbotComponent,
    SkillsComponent,
    ProjectsComponent,
    ExperienceComponent,
    AboutComponent,
    FooterComponent,
  ],
  template: `
    <header class="nav nav--centre" appNavbar></header>
    <main id="top">
      <section class="hero hero--triptych" data-enter aria-labelledby="hero-h" appHero></section>
      <section class="section" id="assistant" aria-labelledby="assistant-h" appChatbot></section>
      <section class="section g2 ground-surface" id="features" aria-labelledby="features-h" appSkills></section>
      <section class="section ground-inverse" id="architecture" aria-labelledby="architecture-h" appProjects></section>
      <section class="section" id="experience" style="--h: 2" data-moment="pinned-chapters" aria-labelledby="experience-h" appExperience></section>
      <section class="section ground-surface" id="faq" aria-labelledby="faq-h" appAbout></section>
    </main>
    <footer class="footer closing footer--statement" id="contact" aria-labelledby="close-h" appFooter></footer>
    <nav class="actionbar" aria-label="Quick actions">
      <a class="btn btn--primary" href="assets/Arun_Angular_Profile.pdf" download>Download resume</a>
    </nav>
  `,
})
export class AppComponent implements AfterViewInit {
  ngAfterViewInit(): void {
    this.loadKitRuntime();
  }

  private async loadKitRuntime(): Promise<void> {
    const base = document.baseURI;
    try {
      await import(/* @vite-ignore */ new URL('assets/system.js', base).href);
      await import(/* @vite-ignore */ new URL('assets/motion/motion.js', base).href);
      await import(/* @vite-ignore */ new URL('assets/layout/layout.js', base).href);
      await import(/* @vite-ignore */ new URL('assets/diagrams/mount.js', base).href);
    } catch (err) {
      console.warn('taste-skill runtime load error:', err);
      document.documentElement.classList.add('m-enter-done', 'mo-safe');
      document.documentElement.dataset['ready'] = '1';
    }
  }
}
