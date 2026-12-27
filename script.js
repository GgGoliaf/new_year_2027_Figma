const countdownEl = document.querySelector("#countdown");

function updateCountdown() {
    if (!countdownEl) return;

    const now = new Date();
    const target = new Date(2027, 0, 1, 0, 0, 0);
    const diff = target.getTime() - now.getTime();

    if (diff <= 0) {
        countdownEl.textContent = "00 : 00 : 00 : 00";
        return;
    }

    const d = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, "0");
    const h = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, "0");
    const m = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0");
    const s = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");

    countdownEl.textContent = `${d} : ${h} : ${m} : ${s}`;
}

if (countdownEl) {
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

const todoForm = document.querySelector("#todoForm");
const todoInput = document.querySelector("#todoInput");
const todoList = document.querySelector("#todoList");
const todoProgressText = document.querySelector("#todoProgressText");
const todoProgressFill = document.querySelector("#todoProgressFill");

const defaultTodos = Array.of(
    { id: "1", text: "Нарядить ёлку", done: true },
    { id: "2", text: "Включить гирлянду", done: true },
    { id: "3", text: "Закрыть долги", done: true },
    { id: "4", text: "Выбрать подарки близким", done: false },
    { id: "5", text: "Загадать желание", done: false }
);

function loadTodos() {
    const saved = localStorage.getItem("ny_todos");
    if (saved === null) return defaultTodos;
    try {
        const data = JSON.parse(saved);
        return Array.isArray(data) ? data : defaultTodos;
    } catch (error) {
        return defaultTodos;
    }
}

function saveTodos() {
    localStorage.setItem("ny_todos", JSON.stringify(todos));
}

let todos = loadTodos();

function renderTodos() {
    if (!todoList) return;
    todoList.innerHTML = "";

    todos.forEach(function (todo) {
        const item = document.createElement("div");
        item.classList.add("todo-item");
        if (todo.done) item.classList.add("done");

        const left = document.createElement("div");
        left.classList.add("todo-left");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = todo.done;

        const text = document.createElement("span");
        text.textContent = todo.text;

        left.append(checkbox, text);

        left.addEventListener("click", function () {
            todo.done = !todo.done;
            saveTodos();
            renderTodos();
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.classList.add("delete-btn");
        deleteBtn.textContent = "✕";

        deleteBtn.addEventListener("click", function () {
            todos = todos.filter(function (t) {
                return t.id !== todo.id;
            });
            saveTodos();
            renderTodos();
        });

        item.append(left, deleteBtn);
        todoList.append(item);
    });

    const doneCount = todos.filter(function (t) { return t.done; }).length;
    const total = todos.length;
    const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

    todoProgressText.textContent = `Выполнено ${doneCount} из ${total} дел`;
    todoProgressFill.style.width = percent + "%";
}

if (todoForm) {
    todoForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const text = todoInput.value.trim();
        if (!text) return;

        todos.push({
            id: crypto.randomUUID(),
            text: text,
            done: false
        });

        saveTodos();
        renderTodos();
        todoForm.reset();
    });

    renderTodos();
}

const calendarGrid = document.querySelector("#calendarGrid");
const dayBadge = document.querySelector("#dayBadge");
const daySub = document.querySelector("#daySub");
const dayTitle = document.querySelector("#dayTitle");
const dayDesc = document.querySelector("#dayDesc");
const completeDayBtn = document.querySelector("#completeDayBtn");
const calendarProgressText = document.querySelector("#calendarProgressText");
const calendarProgressFill = document.querySelector("#calendarProgressFill");

const todayDate = new Date();
const currentDay = todayDate.getMonth() === 11 ? todayDate.getDate() : 27;
const lockedDays = Array.of(7);

const adventTasks = {
    1: { title: "Старт декабря", desc: "Составь список главных целей и желаний, которые хочется успеть реализовать до боя курантов." },
    2: { title: "Зимний плейлист", desc: "Собери подборку любимых новогодних песен и включи её для создания праздничной атмосферы." },
    3: { title: "Согревающий напиток", desc: "Завари ароматный чай с корицей, дольками апельсина и имбирём для уютного вечера." },
    4: { title: "Порядок вокруг", desc: "Разбери рабочий стол и избавься от лишних вещей, чтобы войти в новый год налегке." },
    5: { title: "Список подарков", desc: "Запиши идеи приятных сюрпризов для родных и друзей, чтобы не откладывать покупки на последний день." },
    6: { title: "Огни гирлянд", desc: "Развесь гирлянды по комнате или зажги вечером ароматические свечи." },
    7: { title: "День тёплых слов", desc: "Напиши искреннее сообщение другу или близкому человеку, с которым давно не общался." },
    8: { title: "Цитрусовое настроение", desc: "Купи свежих мандаринов и имбирного печенья к вечернему чаепитию." },
    9: { title: "Зимняя прогулка", desc: "Выйди вечером на прогулку по украшенным улицам города и полюбуйся праздничной иллюминацией." },
    10: { title: "Время для чтения", desc: "Укутайся в тёплый плед и почитай интересную книгу хотя бы полчаса перед сном." },
    11: { title: "Сладкий эксперимент", desc: "Попробуй приготовить домашнее имбирное печенье или горячий какао по новому рецепту." },
    12: { title: "Цифровая уборка", desc: "Удали ненужные скриншоты и старые файлы из галереи телефона, освободив место для новогодних фото." },
    13: { title: "Новогодний декор", desc: "Укрась окна снежинками или поставь на стол композицию из еловых веток." },
    14: { title: "Вечер настольных игр", desc: "Собери семью или друзей за любимой настольной игрой или викториной." },
    15: { title: "Упаковка сюрпризов", desc: "Красиво упакуй уже купленные подарки в крафтовую бумагу и перевяжи лентой." },
    16: { title: "Итоги года", desc: "Выпиши 10 самых ярких и добрых событий, которые произошли с тобой за уходящий год." },
    17: { title: "День доброты", desc: "Сделай небольшой приятный жест: помоги близким, покорми птиц или оставь хорошие чаевые." },
    18: { title: "Праздничный образ", desc: "Продумай, в чём будешь встречать новогоднюю ночь, чтобы чувствовать себя комфортно и нарядно." },
    19: { title: "Рецепты к столу", desc: "Выбери одно новое блюдо или необычный салат, который приготовишь на праздничный ужин." },
    20: { title: "Открытки близким", desc: "Подпиши от руки тёплые новогодние открытки для самых дорогих людей." },
    21: { title: "Самая длинная ночь", desc: "Устрой вечер при свечах без гаджетов — просто отдохни и послушай любимую музыку." },
    22: { title: "Время для себя", desc: "Посвяти вечер отдыху: прими тёплую ванну или просто выспись без будильника." },
    23: { title: "Новогодняя фотосессия", desc: "Сделай несколько атмосферных кадров у ёлки или с бенгальскими огнями на память." },
    24: { title: "Завершение дел", desc: "Закрой оставшиеся рабочие или учебные задачи, чтобы отдыхать на каникулах со спокойной душой." },
    25: { title: "Праздничная выпечка", desc: "Испеки шарлотку с корицей или купи любимый десерт к вечернему чаю." },
    26: { title: "Проверка запасов", desc: "Проверь, все ли подарки готовы, и докупи недостающие мелочи к празднику." },
    27: { title: "Уютный киновечер", desc: "Завари горячий шоколад с маршмеллоу или корицей, выключи верхний свет, включи гирлянду и посмотри один фильм из подборки." },
    28: { title: "Генеральная репетиция", desc: "Включи любимую новогоднюю комедию фоном и начни неспешную подготовку к празднику." },
    29: { title: "Закупка к столу", desc: "Отправься за продуктами для праздничного ужина, не забыв про мандарины и сладости." },
    30: { title: "Предновогодняя суета", desc: "Нарежь ингредиенты для салатов, проверь гирлянды и заряди телефон для поздравлений." },
    31: { title: "Новогодняя ночь", desc: "Подведи итоги, загадай самое заветное желание под бой курантов и встреть Новый 2027 год с улыбкой!" }
};

function loadCompletedDays() {
    const saved = localStorage.getItem("ny_calendar_done");
    if (saved === null) return Array.of();
    try {
        const data = JSON.parse(saved);
        return Array.isArray(data) ? data : Array.of();
    } catch (error) {
        return Array.of();
    }
}

function saveCompletedDays() {
    localStorage.setItem("ny_calendar_done", JSON.stringify(completedDays));
}

let completedDays = loadCompletedDays();
let selectedDay = currentDay;

function renderCalendar() {
    if (!calendarGrid) return;
    calendarGrid.innerHTML = "";

    for (let day = 1; day <= 31; day++) {
        const cell = document.createElement("div");
        cell.classList.add("day-cell");
        cell.textContent = day;

        const isLocked = lockedDays.includes(day);

        if (day === 31) {
            cell.classList.add("newyear");
        } else if (day === currentDay) {
            cell.classList.add("today");
        } else if (isLocked) {
            cell.classList.add("locked");
        } else if (day < currentDay) {
            cell.classList.add("past");
        }

        if (day === selectedDay) {
            cell.classList.add("selected");
        }

        cell.addEventListener("click", function () {
            if (isLocked || day === 31) return;
            selectedDay = day;
            renderCalendar();
        });

        calendarGrid.append(cell);
    }

    const task = adventTasks[selectedDay];

    dayBadge.textContent = `${selectedDay} декабря`;
    daySub.textContent = "Сюрприз дня";
    dayTitle.textContent = task.title;
    dayDesc.textContent = task.desc;

    const isSelectedDone = completedDays.includes(selectedDay);
    completeDayBtn.textContent = isSelectedDone ? "Выполнено ✓" : "Отметить выполненным";
    completeDayBtn.classList.toggle("btn-gold", isSelectedDone);

    const openCount = currentDay;
    const percent = Math.round((openCount / 31) * 100);
    calendarProgressText.textContent = `Открыто ${openCount} из 31 дня`;
    calendarProgressFill.style.width = percent + "%";
}

if (calendarGrid) {
    completeDayBtn.addEventListener("click", function () {
        if (completedDays.includes(selectedDay)) {
            completedDays = completedDays.filter(function (d) { return d !== selectedDay; });
        } else {
            completedDays.push(selectedDay);
        }
        saveCompletedDays();
        renderCalendar();
    });

    renderCalendar();
}

const movieForm = document.querySelector("#movieForm");
const movieTitleInput = document.querySelector("#movieTitle");
const movieYearInput = document.querySelector("#movieYear");
const movieDurationInput = document.querySelector("#movieDuration");
const movieGenreInput = document.querySelector("#movieGenre");
const movieList = document.querySelector("#movieList");

const defaultMovies = Array.of(
    { id: "m1", title: "Один дома", year: 1990, genre: "Комедия", duration: "1 час 43 минуты", poster: "images/home-alone.png", watched: true, rating: 9 },
    { id: "m2", title: "Гринч", year: 2000, genre: "Комедия", duration: "1 час 44 минуты", poster: "images/grinch.png", watched: false, rating: 8 },
    { id: "m3", title: "Полярный экспресс", year: 2004, genre: "Приключения", duration: "1 час 39 минут", poster: "images/polar-express.png", watched: false, rating: 7 },
    { id: "m4", title: "Семьянин", year: 2000, genre: "Мелодрама", duration: "2 часа 5 минут", poster: "images/family-man.png", watched: false, rating: 8 },
    { id: "m5", title: "Рождественские хроники", year: 2018, genre: "Комедия", duration: "1 час 43 минуты", poster: "images/chronicles.png", watched: false, rating: 7 },
    { id: "m6", title: "Клаус", year: 2019, genre: "Комедия", duration: "1 час 37 минуты", poster: "images/klaus.png", watched: false, rating: 10 }
);

function loadMovies() {
    const saved = localStorage.getItem("ny_movies_v2");
    if (saved === null) return defaultMovies;
    try {
        const data = JSON.parse(saved);
        return Array.isArray(data) ? data : defaultMovies;
    } catch (error) {
        return defaultMovies;
    }
}

function saveMovies() {
    localStorage.setItem("ny_movies_v2", JSON.stringify(movies));
}

let movies = loadMovies();

function renderMovies() {
    if (!movieList) return;
    movieList.innerHTML = "";

    movies.forEach(function (movie) {
        const card = document.createElement("div");
        card.classList.add("movie-card");
        if (movie.watched) card.classList.add("watched-card");

        if (movie.poster) {
            const img = document.createElement("img");
            img.src = movie.poster;
            img.alt = movie.title;
            img.classList.add("movie-poster");
            card.append(img);
        } else {
            const placeholder = document.createElement("div");
            placeholder.classList.add("movie-poster");
            placeholder.textContent = "🎬";
            card.append(placeholder);
        }

        const body = document.createElement("div");
        body.classList.add("movie-body");

        const info = document.createElement("div");
        info.classList.add("movie-info");

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const meta = document.createElement("p");
        meta.textContent = `${movie.genre}, ${movie.year}`;

        const dur = document.createElement("p");
        dur.textContent = movie.duration;

        info.append(title, meta, dur);

        const controls = document.createElement("div");
        controls.classList.add("movie-controls");

        const ratingBtn = document.createElement("button");
        ratingBtn.classList.add("rating-btn");
        ratingBtn.textContent = `★ ${movie.rating}`;

        ratingBtn.addEventListener("click", function () {
            movie.rating = movie.rating >= 10 ? 1 : movie.rating + 1;
            saveMovies();
            renderMovies();
        });

        const watchedBtn = document.createElement("button");
        watchedBtn.classList.add("watched-btn");
        watchedBtn.textContent = movie.watched ? "☑ Просмотрено" : "☐ Просмотрено";

        watchedBtn.addEventListener("click", function () {
            movie.watched = !movie.watched;
            saveMovies();
            renderMovies();
        });

        controls.append(ratingBtn, watchedBtn);

        if (!movie.poster) {
            const deleteMovieBtn = document.createElement("button");
            deleteMovieBtn.classList.add("delete-btn");
            deleteMovieBtn.textContent = "✕ Удалить";

            deleteMovieBtn.addEventListener("click", function () {
                movies = movies.filter(function (m) {
                    return m.id !== movie.id;
                });
                saveMovies();
                renderMovies();
            });

            controls.append(deleteMovieBtn);
        }

        body.append(info, controls);
        card.append(body);
        movieList.append(card);
    });
}

if (movieForm) {
    movieForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const newMovie = {
            id: crypto.randomUUID(),
            title: movieTitleInput.value.trim(),
            year: Number(movieYearInput.value),
            genre: movieGenreInput.value,
            duration: movieDurationInput.value.trim(),
            poster: "",
            watched: false,
            rating: 5
        };

        movies.push(newMovie);
        saveMovies();
        renderMovies();
        movieForm.reset();
    });

    renderMovies();
}
