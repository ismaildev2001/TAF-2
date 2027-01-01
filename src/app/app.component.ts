import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { Product, ProductService } from './product.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CurrencyPipe, DecimalPipe, TitleCasePipe],
  template: `
    <header class="topbar">
      <a class="wordmark" href="#top" aria-label="Forma home"><span class="brand-mark">f</span>forma<span class="wordmark-dot">.</span></a>
      <nav aria-label="Main navigation"><a class="nav-link active" href="#catalogue">Shop</a><a class="nav-link" href="#about">Our story</a></nav>
      <div class="top-actions"><span class="top-note">Thoughtful things, every day.</span><button class="bag" aria-label="Shopping bag"><svg viewBox="0 0 24 24" fill="none"><path d="M5 8h14l1 12H4L5 8Z" stroke="currentColor" stroke-width="1.5"/><path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>0</span></button></div>
    </header>
    <main id="top">
      <section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="eyebrow-line"></span>THE GOOD FINDS EDIT</div><h1>Everyday<br><em>made better.</em></h1><p>Well-made essentials and little things that make a big difference. Find your next favourite.</p><a class="hero-cta" href="#catalogue">Explore the collection <span>↘</span></a><div class="hero-foot"><span>CURATED WITH CARE</span><span>01 — 100</span></div></div><div class="hero-visual"><img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=85" alt="Warm, sunlit modern home interior"><div class="image-note"><span class="note-spark">✳</span><span>GOOD DESIGN<br>FEELS LIKE HOME</span></div><div class="hero-sticker">A little<br>more lovely<span>✳</span></div></div><div class="hero-side">A COLLECTION FOR REAL LIFE &nbsp; · &nbsp; NO. 01</div></section>
      <section class="catalogue" id="catalogue"><div class="section-heading"><div><div class="eyebrow"><span class="eyebrow-line"></span>THE COLLECTION</div><h2>Good things,<br class="mobile-break"> <em>right this way.</em></h2></div><div class="result-note">{{ filteredProducts().length }} FINDS TO LOVE <span>✳</span></div></div>
        <div class="controls"><div class="category-tabs" aria-label="Filter by category"><button [class.selected]="activeCategory() === 'all'" (click)="setCategory('all')">Everything <span>{{ products().length }}</span></button>@for (category of categories(); track category) {<button [class.selected]="activeCategory() === category" (click)="setCategory(category)">{{ category | titlecase }}</button>}</div><label class="search"><svg viewBox="0 0 24 24" fill="none"><circle cx="10.8" cy="10.8" r="6.3" stroke="currentColor" stroke-width="1.5"/><path d="m15.5 15.5 4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><input type="search" placeholder="Find something…" (input)="setQuery($event)"></label></div>
        @if (loading()) { <div class="loading"><span class="spinner"></span><p>Finding the good things…</p></div> }
        @else if (error()) { <div class="message"><span class="message-icon">!</span><h3>We couldn’t load the collection.</h3><p>Check your connection and try again.</p><button class="retry" (click)="loadProducts()">Try again ↗</button></div> }
        @else if (filteredProducts().length === 0) { <div class="message"><span class="message-icon">⌕</span><h3>No finds this time.</h3><p>Try another search or category.</p><button class="retry" (click)="resetFilters()">Show everything ↗</button></div> }
        @else { <div class="product-grid">@for (product of filteredProducts(); track product.id) {<article class="product-card"><div class="product-image"><img [src]="product.thumbnail" [alt]="product.title" loading="lazy"><span class="product-category">{{ product.category | titlecase }}</span><button class="favourite" [attr.aria-label]="'Save ' + product.title" (click)="toggleSaved(product.id)" [class.is-saved]="saved().has(product.id)">{{ saved().has(product.id) ? '♥' : '♡' }}</button>@if (product.discountPercentage >= 10) {<span class="sale-tag">A GOOD DEAL</span>}<button class="quick-add" (click)="addToBag(product.id)">{{ addedId() === product.id ? 'Added ✓' : 'Quick add +' }}</button></div><div class="product-info"><div class="product-title-row"><h3>{{ product.title }}</h3><span class="rating">★ {{ product.rating | number:'1.1-1' }}</span></div><p>{{ product.brand || product.category | titlecase }}</p><div class="price-line"><strong>{{ product.price | currency:'USD':'symbol':'1.2-2' }}</strong>@if (product.discountPercentage >= 10) {<span class="old-price">{{ originalPrice(product) | currency:'USD':'symbol':'1.2-2' }}</span><span class="save-label">{{ product.discountPercentage | number:'1.0-0' }}% off</span>}</div></div></article>}</div> }
      </section>
      <section class="end-note" id="about"><span class="end-spark">✳</span><p>Good design should feel good, too.</p><span>Thanks for looking around.</span></section>
    </main>
    <footer><a class="wordmark footer-mark" href="#top"><span class="brand-mark">f</span>forma<span class="wordmark-dot">.</span></a><span>Thoughtful things, every day.</span><span>Made for the everyday.</span></footer>
  `,
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  private readonly productService = inject(ProductService);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly activeCategory = signal('all');
  readonly query = signal('');
  readonly saved = signal(new Set<number>());
  readonly addedId = signal<number | null>(null);
  readonly categories = computed(() => [...new Set(this.products().map((product) => product.category))].sort());
  readonly filteredProducts = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.products().filter((product) => (this.activeCategory() === 'all' || product.category === this.activeCategory()) && (!query || `${product.title} ${product.brand ?? ''} ${product.category}`.toLowerCase().includes(query)));
  });
  ngOnInit(): void { this.loadProducts(); }
  loadProducts(): void {
    this.loading.set(true); this.error.set(false);
    this.productService.getProducts().subscribe({ next: (response) => { this.products.set(response.products); this.loading.set(false); }, error: () => { this.error.set(true); this.loading.set(false); } });
  }
  setCategory(category: string): void { this.activeCategory.set(category); }
  setQuery(event: Event): void { this.query.set((event.target as HTMLInputElement).value); }
  toggleSaved(id: number): void { const next = new Set(this.saved()); next.has(id) ? next.delete(id) : next.add(id); this.saved.set(next); }
  addToBag(id: number): void { this.addedId.set(id); window.setTimeout(() => { if (this.addedId() === id) this.addedId.set(null); }, 1500); }
  resetFilters(): void { this.activeCategory.set('all'); this.query.set(''); const input = document.querySelector<HTMLInputElement>('.search input'); if (input) input.value = ''; }
  originalPrice(product: Product): number { return product.price / (1 - product.discountPercentage / 100); }
}
