import { Directive, ElementRef, Inject, Input, OnDestroy, OnInit, PLATFORM_ID, Renderer2 } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Fades an element in when it scrolls into view.
 * Usage: <section appReveal [revealDelay]="120">
 * The hidden state is only applied in the browser, so server-rendered markup stays visible.
 */
@Directive({
  selector: '[appReveal]',
  standalone: true
})
export class RevealDirective implements OnInit, OnDestroy {
  @Input() revealDelay = 0;

  private observer?: IntersectionObserver;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId) || !('IntersectionObserver' in window)) {
      return;
    }

    const element = this.el.nativeElement;
    this.renderer.addClass(element, 'reveal');
    this.renderer.setStyle(element, '--reveal-delay', `${this.revealDelay}ms`, 2);

    this.observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.renderer.addClass(element, 'is-visible');
          this.observer?.unobserve(element);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    this.observer.observe(element);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
