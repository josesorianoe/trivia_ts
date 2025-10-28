import type {CategoriesResponse, Difficulty, OTDBResponse, OTDBQuestion} from "./interfaces/opendb";

const categorySelect = document.getElementById("category") as HTMLSelectElement;
const difficultySelect = document.getElementById("difficulty") as HTMLSelectElement;
const form = document.getElementById("controls") as HTMLFormElement;
const loadBtn = document.getElementById("loadBtn") as HTMLButtonElement;
const questionsRow = document.getElementById("questionsRow") as HTMLDivElement;
const imageWrap = document.getElementById("imageWrap") as HTMLDivElement;
const categoryImg = document.getElementById("categoryImg") as HTMLImageElement;


async function cargarCategorias() {
  try {
    const response = await fetch("https://opentdb.com/api_category.php");
    if (!response.ok) throw new Error("No se pudieron cargar las categorías");
    const data = (await response.json()) as CategoriesResponse;

    categorySelect.innerHTML = `<option value="">Elige una categoría...</option>`;
    for (const c of data.trivia_categories) {
      const opt = document.createElement("option");
      opt.value = String(c.id);
      opt.textContent = c.name;
      categorySelect.appendChild(opt);
    }
  } catch (e) {
    console.error(e);
  }
}


async function getPreguntas(categoryId: number, difficulty: Difficulty): Promise<OTDBQuestion[]> {
  const url = new URL("https://opentdb.com/api.php");
  url.searchParams.set("amount", "2");
  url.searchParams.set("type", "boolean");
  url.searchParams.set("category", String(categoryId));
  url.searchParams.set("difficulty", difficulty);

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error("Error al pedir preguntas");
  const data = (await response.json()) as OTDBResponse;

  return data.results;
}

function cargarImagen(name: string) {
  imageWrap.classList.remove("d-none");

  categoryImg.alt = `Imagen de: ${name}`;

  // Convertimos el nombre de la categoría en tags simples: espacios -> comas
  const tags = name.toLowerCase()
    .replace(/[^a-z0-9\s]/gi, " ")
    .trim()
    .replace(/\s+/g, ",");

  categoryImg.src = `https://loremflickr.com/900/400/${tags}`;
}


function pintarPreguntas(questions: OTDBQuestion[]) {
  questionsRow.innerHTML = "";

  questions.forEach((pregunta, resultado) => {
    const col = document.createElement("div");
    col.className = "col-12 col-md-6";

    col.innerHTML = `
      <div class="card shadow-sm">
        <div class="card-body d-flex flex-column">
          <span class="badge bg-secondary align-self-start mb-2">${pregunta.difficulty.toUpperCase()}</span>
          <p class="card-text flex-grow-1">${pregunta.question}</p>

          <div class="d-flex gap-2 mt-2">
            <button type="button" class="btn btn-outline-success btn-sm" data-ans="True">Verdadero</button>
            <button type="button" class="btn btn-outline-danger btn-sm" data-ans="False">Falso</button>
          </div>

          <div class="mt-3" id="result-${resultado}"></div>
        </div>
      </div>
    `;

    const trueBtn = col.querySelector('[data-ans="True"]') as HTMLButtonElement;
    const falseBtn = col.querySelector('[data-ans="False"]') as HTMLButtonElement;
    const resultDiv = col.querySelector(`#result-${resultado}`) as HTMLDivElement;

    function handleClick(eleccion: "True" | "False") {
      const correct = pregunta.correct_answer === eleccion;
      resultDiv.innerHTML = correct
        ? `<div class="alert alert-success mb-0">Correcto!</div>`
        : `<div class="alert alert-danger mb-0">Incorrecto</div>`;
    }

    trueBtn.addEventListener("click", () => handleClick("True"));
    falseBtn.addEventListener("click", () => handleClick("False"));

    questionsRow.appendChild(col);
  });
}


form.addEventListener("submit", async (e) => {
  e.preventDefault();
  questionsRow.innerHTML = "";

  const categoryId = Number(categorySelect.value);
  const difficulty = difficultySelect.value as Difficulty;

  if (!categoryId || !difficulty) return;
  
  const categoryName = categorySelect.options[categorySelect.selectedIndex]?.text;

  loadBtn.disabled = true;

  try {
    cargarImagen(categoryName);
    const questions = await getPreguntas(categoryId, difficulty);
    pintarPreguntas(questions);
  } catch (err: any) {
    console.error(err);
  } finally {
    loadBtn.disabled = false;
  }
});

cargarCategorias();