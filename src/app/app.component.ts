import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Meal, MealService } from './meal.service';

// Traductions des valeurs anglaises de l’API.
const CATEGORIES: Record<string, string> = {
  Beef: 'Bœuf', Breakfast: 'Petit-déjeuner', Chicken: 'Volaille', Dessert: 'Desserts', Goat: 'Chèvre',
  Lamb: 'Agneau', Miscellaneous: 'Divers', Pasta: 'Pâtes', Pork: 'Porc', Seafood: 'Fruits de mer',
  Side: 'Accompagnements', Starter: 'Entrées', Vegan: 'Végétalien', Vegetarian: 'Végétarien'
};

const COUNTRIES: Record<string, string> = {
  Afghanistan: 'Afghanistan', Argentina: 'Argentine', Armenia: 'Arménie', Aruba: 'Aruba', Bahamas: 'Bahamas',
  Botswana: 'Botswana', Croatia: 'Croatie', Egypt: 'Égypte', Japan: 'Japon', Philippines: 'Philippines',
  'Saudi Arabia': 'Arabie saoudite', Spain: 'Espagne', Turkey: 'Turquie', Ukraine: 'Ukraine', Uruguay: 'Uruguay'
};

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  private readonly mealService = inject(MealService);

  // L’état de la page
  readonly meals = signal<Meal[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly query = signal('');
  readonly activeCategory = signal('all');
  readonly favourites = signal(new Set<string>());

  // Les valeurs calculées à partir de l’état
  readonly categories = computed(() => [...new Set(this.meals().map((meal) => meal.strCategory))]
    .sort((a, b) => this.category(a).localeCompare(this.category(b), 'fr')));

  readonly filteredMeals = computed(() => {
    const query = this.query().trim().toLowerCase();
    const category = this.activeCategory();

    return this.meals().filter((meal) => {
      const text = `${meal.strMeal} ${this.category(meal.strCategory)} ${this.country(meal)}`.toLowerCase();
      return (category === 'all' || meal.strCategory === category) && text.includes(query);
    });
  });

  ngOnInit(): void {
    this.loadMeals();
  }

  loadMeals(): void {
    this.loading.set(true);
    this.error.set(false);

    this.mealService.getMeals().subscribe({
      next: (meals) => {
        this.meals.set(meals);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }

  category(name: string): string {
    return CATEGORIES[name] ?? name;
  }

  country(meal: Meal): string {
    const name = meal.strCountry || meal.strArea;
    return name ? (COUNTRIES[name] ?? name) : 'Origine inconnue';
  }

  toggleFavourite(id: string): void {
    const next = new Set(this.favourites());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.favourites.set(next);
  }

  resetFilters(): void {
    this.query.set('');
    this.activeCategory.set('all');
  }
}
