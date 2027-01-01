import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

/** Une recette telle que TheMealDB la renvoie. */
export interface Meal {
  idMeal: string;
  strMeal: string;
  strMealAlternate: string | null;
  strCategory: string;
  strArea: string | null;
  strCountry: string | null;
  strInstructions: string;
  strMealThumb: string | null;
  strTags: string | null;
  strYoutube: string | null;
  strSource: string | null;
  strImageSource: string | null;
  strCreativeCommonsConfirmed: string | null;
  dateModified: string | null;
  // Les champs strIngredient1 à 20 et strMeasure1 à 20
  [key: `strIngredient${number}`]: string | null;
  [key: `strMeasure${number}`]: string | null;
}

/** La réponse de l’API : « meals » vaut null quand il n’y a aucun résultat. */
interface MealsResponse {
  meals: Meal[] | null;
}

@Injectable({ providedIn: 'root' })
export class MealService {
  private readonly http = inject(HttpClient);
  private readonly url = 'https://www.themealdb.com/api/json/v1/1/search.php?s=';

  getMeals(): Observable<Meal[]> {
    return this.http.get<MealsResponse>(this.url).pipe(
      // On ne garde que les recettes qui ont une image.
      map((response) => (response.meals ?? []).filter((meal) => meal.strMealThumb))
    );
  }
}
