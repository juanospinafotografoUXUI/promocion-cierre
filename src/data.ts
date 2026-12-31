// Contenido de muestra del prototipo. Las clases se identifican siempre por su posición 1–40 en el área y grado:
// así, al cambiar la distribución, lo ya abierto o completado se conserva.

export type Role = 'coordinador' | 'rector' | 'docente' | 'estudiante' | 'acudiente'
export interface User { role: Role; label: string; name: string; email: string; home: string; does: string; icon: string }
export const USERS: User[] = [
  { role: 'coordinador', label: 'Coordinador', name: 'Andrés Gil', email: 'agil@iesanjose.edu.co', home: '/coordinador/clases', icon: 'account_tree', does: 'Consulta las clases de la institución y las distribuye en los periodos académicos.' },
  { role: 'rector', label: 'Rector', name: 'Carmen Vélez', email: 'cvelez@iesanjose.edu.co', home: '/rector/clases', icon: 'visibility', does: 'Consulta las clases y su distribución, sin modificarlas.' },
  { role: 'docente', label: 'Docente', name: 'Laura Méndez', email: 'lmendez@iesanjose.edu.co', home: '/docente/clases', icon: 'co_present', does: 'Abre y cierra clases, programa actividades y revisa el avance del grupo.' },
  { role: 'estudiante', label: 'Estudiante', name: 'Valentina Acosta', email: 'vacosta@iesanjose.edu.co', home: '/estudiante/clases', icon: 'backpack', does: 'Entra a las clases abiertas, las recorre y resuelve sus actividades.' },
  { role: 'acudiente', label: 'Acudiente', name: 'Martha Ríos', email: 'martha.rios@correo.co', home: '/acudiente/avance', icon: 'family_restroom', does: 'Revisa cuántas clases han completado los estudiantes a su cargo.' },
]

export const TOTAL = 40
export const ORIGINAL = [10, 20, 30, 40]
export const PERIOD_DATES = ['26 ene a 30 abr de 2026', '4 may a 14 ago de 2026', '18 ago a 27 nov de 2026']

export interface Unit { title: string; q: string; comp: string; est: string; ind: string; classes: string[] }
export type CourseId = 'lenguaje-4' | 'matematicas-4' | 'naturales-5' | 'matematicas-5'
export interface Course { id: CourseId; area: string; grade: string; units: Unit[] }

const u = (title: string, q: string, comp: string, est: string, ind: string, classes: string): Unit => ({ title, q, comp, est, ind, classes: classes.split('|') })

export const COURSES: Course[] = [
  { id: 'lenguaje-4', area: 'Lenguaje', grade: '4°', units: [
    u('Cuentos que nos unen', '¿Por qué contamos historias?', 'Comprende cuentos y reconoce su estructura.', 'Lectura en voz alta, cuestionario por clase y cuento propio.', 'Identifica inicio, nudo y desenlace, y describe a los personajes.', 'Érase una vez|Los personajes|El lugar y el tiempo|Inicio, nudo y desenlace|El narrador|Cuentos de mi región|Diálogos|Cambio el final|Escribo mi cuento|Festival de cuentos'),
    u('Palabras que describen', '¿Cómo pintar con palabras?', 'Describe personas, lugares y objetos con precisión.', 'Descripciones orales y escritas, y cuestionario por clase.', 'Usa adjetivos, comparaciones y conectores al describir.', 'Los adjetivos|Describo un objeto|Describo a una persona|Describo un lugar|Sinónimos y antónimos|Comparaciones|Metáforas|El retrato|Reviso mi texto|Galería de descripciones'),
    u('Leer para saber', '¿Qué aprendemos cuando leemos?', 'Lee textos informativos y extrae sus ideas principales.', 'Guías de lectura, cuestionario por clase y exposición.', 'Reconoce la idea principal y organiza información en esquemas.', 'Textos que informan|La idea principal|Ideas secundarias|Títulos e imágenes|La noticia|El afiche|Mapas de ideas|Busco información|El resumen|Exposición final'),
    u('Mi primer libro', '¿Cómo nace un libro?', 'Planea, escribe y corrige un texto propio.', 'Seguimiento a los borradores y publicación del libro.', 'Planea, escribe, corrige y presenta su libro.', 'Las partes de un libro|Elijo un tema|Hago mi plan|Primer borrador|La puntuación|La ortografía|Segundo borrador|Las ilustraciones|La portada|Lanzamiento del libro'),
  ] },
  { id: 'matematicas-4', area: 'Matemáticas', grade: '4°', units: [
    u('Números que cuentan', '¿Para qué usamos números grandes?', 'Resuelve problemas con números naturales.', 'Cuestionario por clase y solución de problemas.', 'Lee, compara y opera números de hasta seis cifras.', 'Números de seis cifras|Valor posicional|Comparo y ordeno|Redondeo|Sumas|Restas|Multiplicación|División|Problemas de dos pasos|Reto de números'),
    u('Formas y medidas', '¿Qué formas nos rodean?', 'Reconoce figuras y mide sus lados y ángulos.', 'Construcciones, cuestionario por clase y taller de medida.', 'Clasifica polígonos, mide ángulos y calcula perímetros.', 'Líneas y ángulos|Mido ángulos|Triángulos|Cuadriláteros|Perímetro|Área con cuadrículas|Simetría|Unidades de longitud|Medidas en casa|Diseño un parque'),
    u('Fracciones en la vida', '¿Cómo repartir en partes iguales?', 'Usa fracciones para representar partes de un todo.', 'Material concreto y cuestionario por clase.', 'Representa, compara y suma fracciones sencillas.', '¿Qué es una fracción?|Mitades y cuartos|Fracciones en la recta|Fracciones equivalentes|Comparo fracciones|Sumo fracciones|Resto fracciones|Fracción de un número|Recetas con fracciones|Feria de fracciones'),
    u('Datos y azar', '¿Qué nos cuentan los datos?', 'Recoge, organiza e interpreta datos.', 'Encuesta del curso y cuestionario por clase.', 'Lee tablas y gráficas, y describe qué es más probable.', 'Hago preguntas|Recojo datos|Tablas|Gráficas de barras|Pictogramas|La moda|Seguro, posible, imposible|Más o menos probable|Encuesta del curso|Presento mis datos'),
  ] },
  { id: 'naturales-5', area: 'Ciencias Naturales', grade: '5°', units: [
    u('La célula, unidad de la vida', '¿De qué estamos hechos los seres vivos?', 'Explica que los seres vivos están formados por células y relaciona sus partes con la función que cumplen.', 'Observación guiada con microscopio, cuestionario por clase y construcción de un modelo de célula.', 'Nombra las partes de la célula, usa el microscopio y trabaja en equipo.', '¿Qué es una célula?|Partes de la célula|Célula animal y célula vegetal|Los microscopios|Niveles de organización|Los tejidos|Los órganos|Los sistemas del cuerpo|Cuidado del cuerpo|Feria de la célula'),
    u('Los seres vivos y su entorno', '¿Cómo se relacionan los seres vivos con el lugar donde viven?', 'Explica las relaciones entre los seres vivos y su entorno en un ecosistema.', 'Registro de observación de un ecosistema cercano, cuestionario por clase y proyecto final.', 'Clasifica seres vivos, describe cadenas alimentarias y propone acciones de cuidado.', 'Los reinos de la naturaleza|Plantas y fotosíntesis|Los animales|Hongos y bacterias|Los ecosistemas|Cadenas alimentarias|Relaciones entre especies|Ecosistemas de Colombia|Especies en peligro|Proyecto: mi ecosistema'),
    u('La materia y sus cambios', '¿Por qué cambian las cosas que nos rodean?', 'Diferencia los cambios físicos y químicos de la materia en situaciones cotidianas.', 'Experimentos en clase, cuestionario y laboratorio de mezclas.', 'Mide masa y volumen, separa mezclas y registra resultados.', '¿Qué es la materia?|Estados de la materia|Masa y volumen|Cambios físicos|Cambios químicos|Las mezclas|Separar mezclas|La energía|Calor y temperatura|Laboratorio de mezclas'),
    u('La Tierra y el universo', '¿Qué lugar ocupa la Tierra en el universo?', 'Describe los movimientos de la Tierra y sus efectos en la vida diaria.', 'Modelo del sistema solar, cuestionario y muestra de ciencias.', 'Explica el día, la noche y las estaciones, y cuida los recursos naturales.', 'El sistema solar|Rotación y traslación|La Luna y sus fases|Las capas de la Tierra|Las rocas|El ciclo del agua|El clima|Los recursos naturales|Cuidado del planeta|Muestra de ciencias'),
  ] },
  { id: 'matematicas-5', area: 'Matemáticas', grade: '5°', units: [
    u('Grandes números', '¿Qué tan grande puede ser un número?', 'Resuelve problemas con números de muchas cifras.', 'Cuestionario por clase y solución de problemas.', 'Lee, compara y opera números grandes, y reconoce divisores.', 'Millones|Valor posicional|Comparo y ordeno|Operaciones combinadas|Múltiplos|Divisores|Números primos|Potencias|Problemas con millones|Reto de cálculo'),
    u('Decimales', '¿Qué hay entre un número y el siguiente?', 'Usa números decimales en situaciones de medida y dinero.', 'Cuestionario por clase y tienda escolar.', 'Lee, compara y opera números decimales.', 'Décimas y centésimas|Decimales en la recta|Comparo decimales|Decimales y fracciones|Sumo decimales|Resto decimales|Multiplico decimales|Divido decimales|Porcentajes|Tienda escolar'),
    u('Áreas y volúmenes', '¿Cuánto espacio ocupa?', 'Calcula áreas y volúmenes de figuras y cuerpos conocidos.', 'Construcción de cuerpos y cuestionario por clase.', 'Calcula áreas y volúmenes, y elige la unidad adecuada.', 'Área del rectángulo|Área del triángulo|Área del paralelogramo|Figuras compuestas|El círculo|Cuerpos geométricos|Volumen del prisma|Capacidad|Escalas y planos|Construyo una maqueta'),
    u('Estadística', '¿Cómo decidir con datos?', 'Interpreta datos y calcula medidas de tendencia.', 'Proyecto de datos y cuestionario por clase.', 'Calcula promedio, mediana y moda, y lee gráficas.', 'Variables|Tablas de frecuencia|Gráficas de línea|Gráficas circulares|El promedio|La mediana|La moda|Probabilidad|Analizo una noticia|Proyecto de datos'),
  ] },
]
export const course = (id: string) => COURSES.find((c) => c.id === id)

const PAGES = [4, 5, 4, 3, 5, 4, 4, 5, 3, 4]
export interface Clase { n: number; title: string; unit: number; pages: number }
export function clase(c: Course, n: number): Clase {
  const unit = Math.floor((n - 1) / 10), j = (n - 1) % 10
  return { n, unit, title: c.units[unit]!.classes[j]!, pages: PAGES[(j + unit) % 10]! }
}

/* Grupo de la docente */
export const GROUP = { course: 'naturales-5' as CourseId, name: '5A', size: 32 }
export const TEACHERS: Partial<Record<CourseId, string>> = { 'naturales-5': 'Laura Méndez', 'matematicas-5': 'Carlos Duarte' }

export interface Activity { id: string; course: CourseId; n: number; kind: 'quiz' | 'file'; title: string; quiz?: { q: string; options: string[]; ok: number }[] }
export const ACTIVITIES: Activity[] = [
  { id: 'a1', course: 'naturales-5', n: 1, kind: 'file', title: 'Observación en el laboratorio' },
  { id: 'a2', course: 'naturales-5', n: 2, kind: 'quiz', title: 'Quiz: partes de la célula', quiz: [
    { q: '¿Qué parte controla las funciones de la célula?', options: ['El núcleo', 'La membrana', 'El citoplasma'], ok: 0 },
    { q: '¿Qué hace la membrana celular?', options: ['Produce luz', 'Protege la célula y deja pasar sustancias', 'Guarda el ADN'], ok: 1 },
    { q: '¿Dónde flotan los organelos?', options: ['En la pared celular', 'En el núcleo', 'En el citoplasma'], ok: 2 }] },
  { id: 'a3', course: 'naturales-5', n: 2, kind: 'file', title: 'Mi modelo de célula' },
  { id: 'a4', course: 'naturales-5', n: 2, kind: 'quiz', title: 'Repaso de organelos', quiz: [
    { q: '¿Qué organelo produce energía?', options: ['La mitocondria', 'La vacuola', 'El ribosoma'], ok: 0 },
    { q: '¿Qué organelo fabrica proteínas?', options: ['La vacuola', 'El ribosoma', 'El cloroplasto'], ok: 1 }] },
  { id: 'a5', course: 'naturales-5', n: 2, kind: 'file', title: 'Dibujo de mi célula' },
  { id: 'a6', course: 'naturales-5', n: 3, kind: 'quiz', title: 'Comparo células', quiz: [
    { q: '¿Cuál célula tiene cloroplastos?', options: ['La animal', 'La vegetal', 'Las dos'], ok: 1 },
    { q: '¿Qué tienen en común las dos?', options: ['Pared celular', 'Cloroplastos', 'Núcleo'], ok: 2 }] },
  { id: 'a7', course: 'naturales-5', n: 3, kind: 'file', title: 'Mi célula vegetal' },
]
export const KIND = { quiz: 'Cuestionario', file: 'Cargue de archivos' }
/** Peso de los componentes interactivos: pertenece a la clase 2. */
export const INTERACTIVE = { course: 'naturales-5' as CourseId, n: 2, weight: 10 }

/* 32 estudiantes de 5A: clases que completaron y a las que asistieron. El avance de Valentina sale del estado. */
export interface Student { name: string; done: number[]; att: number[]; live?: boolean }
const st = (name: string, done: number, att = 2): Student => ({ name, done: [1, 2].slice(0, done), att: [1, 2].slice(0, att) })
export const STUDENTS: Student[] = [
  { ...st('Acosta Ríos, Valentina', 1), live: true },
  st('Bermúdez Cano, Samuel', 1), st('Cárdenas Mejía, Isabella', 1, 1), st('Duque Henao, Matías', 1), st('Echeverri Ruiz, Sara', 2), st('Franco López, Emiliano', 0, 1), st('García Ospina, Mariana', 1), st('Hoyos Vélez, Tomás', 1),
  st('Jaramillo Soto, Luciana', 2), st('Jiménez Arias, Nicolás', 1), st('Londoño Gil, Antonia', 1), st('López Marín, Jerónimo', 2), st('Marulanda Díaz, Salomé', 1, 1), st('Mesa Restrepo, Martín', 1), st('Montoya Rúa, Gabriela', 2), st('Moreno Zapata, Simón', 0, 1),
  st('Muñoz Tobón, Violeta', 1), st('Naranjo Cruz, Joaquín', 2), st('Orozco Peña, Manuela', 1), st('Osorio Lara, Daniel', 1, 1), st('Palacio Vera, Elena', 2), st('Pérez Uribe, Andrés', 1), st('Quintero Mora, Sofía', 1), st('Ramírez Toro, Lucas', 0, 1),
  st('Rendón Silva, Camila', 2), st('Rojas Pineda, Felipe', 1), st('Salazar Ortiz, Julieta', 1), st('Sánchez Ríos, David', 1, 1), st('Torres Gaviria, Paula', 2), st('Valencia Nieto, Juan', 1), st('Vargas Cortés, Emma', 0, 1), st('Zuluaga Parra, Miguel', 2),
]

/* Asistencia de Valentina en Matemáticas. La de Ciencias Naturales sale de su registro en STUDENTS. Sin `ok` = el docente no la registró. */
export const ATTENDANCE: Partial<Record<CourseId, Record<number, { at: string; ok?: boolean }>>> = {
  'matematicas-5': Object.fromEntries(['01-28', '01-29', '01-30', '02-02', '02-03', '02-04', '02-05', '02-06', '02-09', '02-10']
    .map((d, i) => [i + 1, { at: `2026-${d}T08:00`, ok: i === 9 ? undefined : i !== 5 }])),
}

/* Áreas de Valentina. Las que no tienen `course` solo muestran su resumen. */
export const AREAS: { id: string; name: string; icon: string; tone: string; course?: CourseId; done?: number; open?: number; att?: number }[] = [
  { id: 'naturales-5', name: 'Ciencias Naturales', icon: 'eco', tone: 'green', course: 'naturales-5' },
  { id: 'matematicas-5', name: 'Matemáticas', icon: 'calculate', tone: 'blue', course: 'matematicas-5' },
  { id: 'lenguaje-5', name: 'Lenguaje', icon: 'menu_book', tone: 'indigo', done: 5, open: 10, att: 9 },
  { id: 'sociales-5', name: 'Ciencias Sociales', icon: 'public', tone: 'orange', done: 2, open: 8, att: 8 },
]
