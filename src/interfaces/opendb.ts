export interface CategoriesResponse {
  trivia_categories: TriviaCategory[];
}
export interface TriviaCategory {
  id: number;
  name: string;
}

export type Difficulty = "easy" | "medium" | "hard";

export interface OTDBResponse {
  response_code: number;
  results: OTDBQuestion[];
}

export interface OTDBQuestion {
  category: string;
  type: "boolean" | "multiple";
  difficulty: Difficulty;
  question: string; 
  correct_answer: "True" | "False";
  incorrect_answers: string[];
}
