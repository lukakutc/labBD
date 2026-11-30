// ============================================================
// DATOS DE PRUEBA - escuela_neuquen
// Ejecutar en mongosh DESPUÉS de crear las colecciones.
// Orden: empleado -> materia -> alumno -> intervencion -> salida
// ============================================================
db = db.getSiblingDB("escuela_neuquen");

// ---------- Helpers ----------
// Referencia desnormalizada {_id, tipo_doc, nro_doc, nombre, apellido}
const ref = d => ({ _id: d._id, tipo_doc: d.tipo_doc, nro_doc: d.nro_doc, nombre: d.nombre, apellido: d.apellido });
const cargo = (nombre, horas, desc, ini, fin) => {
  const c = { nombre_cargo: nombre, cantidad_horas: NumberInt(horas), descripcion_cargo: desc, fecha_ini: ISODate(ini) };
  if (fin) c.fecha_fin = ISODate(fin);
  return c;
};
const sinTildes = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// ============================================================
// 1) EMPLEADOS (8 docentes + 2 asesores)
//    - 6 con nombre que empieza con M (Marcela, Martín, Mariana, Mauricio, Marta, Mónica)
//    - 8 con nacimiento anterior a 2000-01-01 (Julieta y Nicolás nacieron después)
// ============================================================
const marcela = {
  _id: ObjectId(), tipo_doc: "DNI", nro_doc: "26111222", nombre: "Marcela", apellido: "Fernández",
  domicilio: "Belgrano 450, Neuquén", nacionalidad: "Argentina",
  fecha_nacimiento: ISODate("1978-04-12"), fecha_ingreso: ISODate("2005-03-01"),
  titulo_habilitante: "Profesora en Letras", telefono: "2994111222", email: "marcela.fernandez@escuela.edu.ar",
  tipo_empleado: "Docente",
  cargos: [
    cargo("profesor titular", 20, "Titular de Lengua", "2005-03-01"),
    cargo("coordinador", 10, "Coordinadora del área Humanidades e Idiomas", "2015-03-01")
  ]
};
const martin = {
  _id: ObjectId(), tipo_doc: "DNI", nro_doc: "28333444", nombre: "Martín", apellido: "Gómez",
  domicilio: "Av. Olascoaga 1200, Neuquén", nacionalidad: "Argentina",
  fecha_nacimiento: ISODate("1983-09-23"), fecha_ingreso: ISODate("2010-03-01"),
  titulo_habilitante: "Profesor en Matemática", telefono: "2994333444", email: "martin.gomez@escuela.edu.ar",
  tipo_empleado: "Docente",
  cargos: [
    cargo("profesor titular", 30, "Titular de Matemática", "2010-03-01"),
    cargo("coordinador", 10, "Coordinador del área Ciencias y Educación Física", "2016-03-01")
  ]
};
const mariana = {
  _id: ObjectId(), tipo_doc: "DNI", nro_doc: "30555666", nombre: "Mariana", apellido: "Rojas",
  domicilio: "Ministro González 880, Neuquén", nacionalidad: "Argentina",
  fecha_nacimiento: ISODate("1985-02-17"), fecha_ingreso: ISODate("2012-03-01"),
  titulo_habilitante: "Profesora en Historia", telefono: "2994555666", email: "mariana.rojas@escuela.edu.ar",
  tipo_empleado: "Docente",
  cargos: [ cargo("profesor titular", 20, "Titular de Ciencias Sociales", "2012-03-01") ]
};
const mauricio = {
  _id: ObjectId(), tipo_doc: "DNI", nro_doc: "34777888", nombre: "Mauricio", apellido: "Peralta",
  domicilio: "Santa Fe 310, Neuquén", nacionalidad: "Argentina",
  fecha_nacimiento: ISODate("1990-11-05"), fecha_ingreso: ISODate("2016-03-01"),
  titulo_habilitante: "Profesor en Inglés", telefono: "2994777888", email: "mauricio.peralta@escuela.edu.ar",
  tipo_empleado: "Docente",
  cargos: [ cargo("profesor titular", 20, "Titular de Inglés", "2016-03-01") ]
};
const marta = {
  _id: ObjectId(), tipo_doc: "DNI", nro_doc: "22999000", nombre: "Marta", apellido: "Sosa",
  domicilio: "Mitre 95, Neuquén", nacionalidad: "Argentina",
  fecha_nacimiento: ISODate("1972-06-30"), fecha_ingreso: ISODate("2000-03-01"),
  titulo_habilitante: "Profesora en Letras", telefono: "2994999000", email: "marta.sosa@escuela.edu.ar",
  tipo_empleado: "Docente",
  cargos: [ cargo("profesor titular", 25, "Titular de Lengua (ciclo básico)", "2000-03-01") ]
};
const lucas = {
  _id: ObjectId(), tipo_doc: "DNI", nro_doc: "33121314", nombre: "Lucas", apellido: "Herrera",
  domicilio: "Rivadavia 720, Neuquén", nacionalidad: "Argentina",
  fecha_nacimiento: ISODate("1988-01-19"), fecha_ingreso: ISODate("2014-03-01"),
  titulo_habilitante: "Profesor de Educación Física", telefono: "2994121314", email: "lucas.herrera@escuela.edu.ar",
  tipo_empleado: "Docente",
  cargos: [
    cargo("profesor suplente", 15, "Suplente de Educación Física", "2014-03-01", "2018-12-20"),
    cargo("profesor titular", 20, "Titular de Educación Física", "2019-03-01")
  ]
};
const julieta = {
  _id: ObjectId(), tipo_doc: "DNI", nro_doc: "42151617", nombre: "Julieta", apellido: "Acosta",
  domicilio: "Alberdi 55, Neuquén", nacionalidad: "Argentina",
  fecha_nacimiento: ISODate("2000-06-15"), fecha_ingreso: ISODate("2023-03-01"),
  titulo_habilitante: "Profesora en Biología", telefono: "2994151617", email: "julieta.acosta@escuela.edu.ar",
  tipo_empleado: "Docente",
  cargos: [ cargo("profesor suplente", 12, "Suplente de Ciencias Naturales", "2023-03-01") ]
};
const nicolas = {
  _id: ObjectId(), tipo_doc: "DNI", nro_doc: "43181920", nombre: "Nicolás", apellido: "Benítez",
  domicilio: "Corrientes 640, Neuquén", nacionalidad: "Argentina",
  fecha_nacimiento: ISODate("2001-02-10"), fecha_ingreso: ISODate("2024-03-01"),
  titulo_habilitante: "Profesor de Educación Física", telefono: "2994181920", email: "nicolas.benitez@escuela.edu.ar",
  tipo_empleado: "Docente",
  cargos: [ cargo("profesor suplente", 10, "Suplente de Educación Física", "2024-03-01") ]
};
const monica = {
  _id: ObjectId(), tipo_doc: "DNI", nro_doc: "24212223", nombre: "Mónica", apellido: "Villalba",
  domicilio: "Av. Argentina 2100, Neuquén", nacionalidad: "Argentina",
  fecha_nacimiento: ISODate("1975-08-08"), fecha_ingreso: ISODate("2003-03-01"),
  titulo_habilitante: "Licenciada en Psicopedagogía", telefono: "2994212223", email: "monica.villalba@escuela.edu.ar",
  tipo_empleado: "Asesor Pedagogico", matricula: "MP-4521"
};
const raul = {
  _id: ObjectId(), tipo_doc: "DNI", nro_doc: "27242526", nombre: "Raúl", apellido: "Quiroga",
  domicilio: "Independencia 380, Neuquén", nacionalidad: "Argentina",
  fecha_nacimiento: ISODate("1980-12-01"), fecha_ingreso: ISODate("2008-03-01"),
  titulo_habilitante: "Licenciado en Psicología", telefono: "2994242526", email: "raul.quiroga@escuela.edu.ar",
  tipo_empleado: "Asesor Pedagogico", matricula: "MP-5873"
};

db.empleado.insertMany([marcela, martin, mariana, mauricio, marta, lucas, julieta, nicolas, monica, raul]);

// ============================================================
// 2) MATERIAS (6). Todas con dictado en 2026 (sección A, turno Mañana).
//    Se agregan dictados 2024/2025 solo donde una salida histórica los referencia.
//    Coordinadores de área: Marcela (Humanidades) y Martín (Ciencias y Ed. Física).
// ============================================================
const dictado = (anio, docente) => ({ ciclo_lectivo: NumberInt(anio), seccion: "A", turno: "Mañana", docente: ref(docente) });
const areaHum = { nombre_area: "Humanidades e Idiomas", descripcion: "Lengua, Ciencias Sociales e Inglés", coordinador: ref(marcela) };
const areaCie = { nombre_area: "Ciencias y Educación Física", descripcion: "Matemática, Ciencias Naturales y Educación Física", coordinador: ref(martin) };

const lengua = {
  _id: ObjectId(), nombre: "Lengua", descripcion: "Lengua y literatura", anio_academico: NumberInt(1), area: areaHum,
  dictados: [dictado(2024, marta), dictado(2026, marta)]
};
const edFisica = {
  _id: ObjectId(), nombre: "Educación Física", descripcion: "Educación física y deportes", anio_academico: NumberInt(2), area: areaCie,
  dictados: [dictado(2024, lucas), dictado(2025, lucas), dictado(2026, lucas)]
};
const csNaturales = {
  _id: ObjectId(), nombre: "Ciencias Naturales", descripcion: "Biología, física y química básicas", anio_academico: NumberInt(2), area: areaCie,
  dictados: [dictado(2026, julieta)]
};
const csSociales = {
  _id: ObjectId(), nombre: "Ciencias Sociales", descripcion: "Historia y geografía", anio_academico: NumberInt(3), area: areaHum,
  dictados: [dictado(2024, mariana), dictado(2025, mariana), dictado(2026, mariana)]
};
const ingles = {
  _id: ObjectId(), nombre: "Inglés", descripcion: "Lengua extranjera: inglés", anio_academico: NumberInt(4), area: areaHum,
  dictados: [dictado(2025, mauricio), dictado(2026, mauricio)]
};
const matematica = {
  _id: ObjectId(), nombre: "Matemática", descripcion: "Matemática general", anio_academico: NumberInt(5), area: areaCie,
  dictados: [dictado(2026, martin)]
};

db.materia.insertMany([lengua, csSociales, matematica, ingles, edFisica, csNaturales]);

// ============================================================
// 3) ALUMNOS (25): 5 por año, todos sección "A", turno "Mañana".
// ============================================================
const materiasPorAnio = { 1: [lengua], 2: [edFisica, csNaturales], 3: [csSociales], 4: [ingles], 5: [matematica] };
const tutoresBase = [["Carlos", "Padre"], ["Laura", "Madre"], ["Jorge", "Padre"], ["Silvia", "Madre"], ["Roberto", "Padre"]];

function crearAlumno(anio, idx, nombre, apellido, dni) {
  const [tNombre, parentesco] = tutoresBase[idx];
  const domicilio = "Calle Los Pinos " + (100 + anio * 10 + idx) + ", Neuquén";
  const tutor = {
    tipo_doc: "DNI", nro_doc: "2" + dni.slice(1), nombre: tNombre, apellido: apellido,
    domicilio: domicilio, fecha_nacimiento: ISODate("1980-05-1" + idx), telefono: "29945" + dni.slice(2),
    email: tNombre.toLowerCase() + "." + sinTildes(apellido).toLowerCase() + "@mail.com", parentesco: parentesco
  };
  const cursos = [];
  for (let k = 1; k <= anio; k++) {
    cursos.push({ ciclo_lectivo: NumberInt(2026 - (anio - k)), anio_academico: NumberInt(k), seccion: "A", turno: "Mañana" });
  }
  const notif = [{ tipo_doc: tutor.tipo_doc, nro_doc: tutor.nro_doc }];
  const cursadas = materiasPorAnio[anio].map((m, j) => ({
    dictado: { materia_id: m._id, nombre: m.nombre, ciclo_lectivo: NumberInt(2026), seccion: "A", turno: "Mañana" },
    calificaciones: [
      { nota: 6 + ((idx + j) % 5), fecha: ISODate("2026-05-29"), tipo_calificacion: "Primer trimestre", tutores_notificados: notif },
      { nota: 7 + ((idx + j + 1) % 4), fecha: ISODate("2026-08-28"), tipo_calificacion: "Segundo trimestre", tutores_notificados: notif }
    ]
  }));
  return {
    _id: ObjectId(), tipo_doc: "DNI", nro_doc: dni, nombre: nombre, apellido: apellido,
    domicilio: domicilio, nacionalidad: "Argentina",
    fecha_nacimiento: ISODate((2014 - anio) + "-0" + (idx + 1) + "-1" + (idx + 2)),
    fecha_ingreso: ISODate((2027 - anio) + "-03-01"),
    cursos: cursos, tutores: [tutor], cursadas: cursadas
  };
}

const datosAlumnos = [
  // 1er año (ingreso 2026)
  [1, "Valentina", "Sánchez", "54100101"], [1, "Joaquín", "Pérez", "54100102"], [1, "Camila", "Díaz", "54100103"],
  [1, "Thiago", "López", "54100104"], [1, "Sofía", "Molina", "54100105"],
  // 2do año (ingreso 2025)
  [2, "Benjamín", "Castro", "53100201"], [2, "Martina", "Ríos", "53100202"], [2, "Lautaro", "Vega", "53100203"],
  [2, "Lucía", "Ortiz", "53100204"], [2, "Bautista", "Silva", "53100205"],
  // 3er año (ingreso 2024)
  [3, "Agustina", "Romero", "52100301"], [3, "Franco", "Medina", "52100302"], [3, "Julia", "Navarro", "52100303"],
  [3, "Santino", "Flores", "52100304"], [3, "Emma", "Aguirre", "52100305"],
  // 4to año (ingreso 2023)
  [4, "Tomás", "Cabrera", "51100401"], [4, "Renata", "Luna", "51100402"], [4, "Ignacio", "Paz", "51100403"],
  [4, "Abril", "Giménez", "51100404"], [4, "Facundo", "Ramos", "51100405"],
  // 5to año (ingreso 2022)
  [5, "Delfina", "Suárez", "50100501"], [5, "Gonzalo", "Núñez", "50100502"], [5, "Micaela", "Ponce", "50100503"],
  [5, "Nahuel", "Correa", "50100504"], [5, "Rocío", "Méndez", "50100505"]
];

const al = { 1: [], 2: [], 3: [], 4: [], 5: [] };   // alumnos agrupados por año
datosAlumnos.forEach(([anio, nombre, apellido, dni]) => {
  al[anio].push(crearAlumno(anio, al[anio].length, nombre, apellido, dni));
});
const todosAlumnos = [].concat(al[1], al[2], al[3], al[4], al[5]);

db.alumno.insertMany(todosAlumnos);

// ============================================================
// 4) INTERVENCIONES (10): 5 en 2026, el resto 2024/2025.
//    Alumno y asesor existen; el tutor es el tutor real del alumno;
//    el alumno ya estaba inscripto a la fecha de la intervención.
// ============================================================
const interv = (motivo, descripcion, fecha, gravedad, alumno, asesor) => ({
  motivo: motivo, descripcion: descripcion, fecha: ISODate(fecha), gravedad: gravedad,
  alumno: ref(alumno),
  tutor: alumno.tutores.map(t => ({ tipo_doc: t.tipo_doc, nro_doc: t.nro_doc, nombre: t.nombre, apellido: t.apellido })),
  asesor: ref(asesor)
});

db.intervencion.insertMany([
  // --- 2026 ---
  interv("Conflicto entre pares", "Discusión reiterada con compañeros durante los recreos.", "2026-03-18", "Media", al[1][0], monica),
  interv("Inasistencias reiteradas", "Más de 8 inasistencias injustificadas en el trimestre.", "2026-04-22", "Alta", al[2][1], raul),
  interv("Bajo rendimiento académico", "Dificultades de comprensión en varias materias.", "2026-06-10", "Baja", al[3][2], monica),
  interv("Situación de acoso escolar", "Denuncia de hostigamiento por parte de otros estudiantes.", "2026-08-05", "Muy alta", al[4][3], monica),
  interv("Problemas de conducta", "Interrupciones constantes y faltas de respeto en clase.", "2026-10-14", "Alta", al[5][4], raul),
  // --- 2025 ---
  interv("Falta de integración grupal", "Aislamiento durante actividades grupales.", "2025-05-12", "Baja", al[2][3], raul),
  interv("Inasistencias reiteradas", "Ausencias frecuentes los días lunes.", "2025-09-03", "Media", al[3][0], raul),
  interv("Conflicto con docente", "Desacuerdo con una evaluación; se mediaron las partes.", "2025-11-20", "Alta", al[5][2], monica),
  // --- 2024 ---
  interv("Bajo rendimiento académico", "Se acordó plan de apoyo escolar.", "2024-06-18", "Media", al[4][1], monica),
  interv("Problemas de conducta", "Llamado de atención por conducta en salida escolar.", "2024-10-08", "Baja", al[5][1], raul)
]);

// ============================================================
// 5) SALIDAS (10)
//    participantes = alumnos del curso que corresponde a ese dictado/año
//    acompaniantes = docentes
// ============================================================
// Valida que el dictado exista en la materia (si no, aborta el script)
const dic = (m, anio) => {
  if (!m.dictados.some(d => Number(d.ciclo_lectivo) === anio)) throw new Error(`No existe dictado ${anio} de ${m.nombre}`);
  return { materia_id: m._id, nombre: m.nombre, ciclo_lectivo: NumberInt(anio), seccion: "A", turno: "Mañana" };
};
const trans = (cuit, nombre, dir, tel, mail, veh, costo) => ({
  cuit: cuit, nombre: nombre, direccion: dir, telefono: tel, email: mail, cant_vehiculos: NumberInt(veh), costo_total: costo
});
const andesMar = trans("30-71234567-8", "Transportes Andes del Sur", "Ruta 22 km 1230, Neuquén", "2994700100", "reservas@andesdelsur.com.ar", 2, 1850000);
const patagonia = trans("30-70987654-3", "Patagonia Bus S.R.L.", "Av. Olascoaga 3400, Neuquén", "2994700200", "contacto@patagoniabus.com.ar", 1, 620000);

const salida = (estado, tipo, desc, ini, fin, transporte, lugares, dictadoRef, participantes, acomp) => ({
  estado: estado, tipo: tipo, descripcion: desc, fecha_inicio: ISODate(ini), fecha_fin: ISODate(fin),
  transporte: transporte, lugares: lugares.map(l => ({ lugar: l })), dictado: dictadoRef,
  participantes: participantes.map(ref), acompaniantes: acomp.map(ref)
});

db.salida.insertMany([
  // ---- 2026 ----
  salida("en curso", "fin de curso", "Viaje de fin de curso de 4to año", "2026-11-28", "2026-12-10",
    andesMar, ["San Carlos de Bariloche", "Villa La Angostura"], dic(ingles, 2026), al[4], [mauricio, mariana]),
  salida("planificada", "fin de curso", "Viaje de fin de curso de 5to año", "2026-12-02", "2026-12-15",
    andesMar, ["Mendoza", "San Rafael"], dic(matematica, 2026), al[5], [martin, marta]),
  salida("finalizada", "estudios", "Visita al Museo Gregorio Álvarez", "2026-05-14", "2026-05-14",
    patagonia, ["Museo Gregorio Álvarez, Neuquén"], dic(csSociales, 2026), al[3], [mariana, julieta]),
  salida("finalizada", "educacion fisica", "Jornada de deportes en la costa del Limay", "2026-09-18", "2026-09-19",
    patagonia, ["Balneario Municipal, Neuquén"], dic(edFisica, 2026), al[2], [lucas, nicolas]),
  // ---- 2025 ----
  salida("finalizada", "fin de curso", "Viaje de fin de curso 2025 (4to año)", "2025-12-03", "2025-12-12",
    andesMar, ["Las Grutas", "Puerto Madryn"], dic(ingles, 2025), al[5], [mauricio, marcela]),
  salida("finalizada", "estudios", "Visita a yacimiento paleontológico", "2025-06-10", "2025-06-11",
    patagonia, ["Villa El Chocón"], dic(csSociales, 2025), al[4], [mariana, marta]),
  salida("cancelada", "educacion fisica", "Torneo intercolegial (cancelado por clima)", "2025-09-12", "2025-09-13",
    patagonia, ["Cipolletti"], dic(edFisica, 2025), al[3], [lucas, julieta]),
  // ---- 2024 ----
  salida("finalizada", "estudios", "Visita a la Legislatura provincial", "2024-05-08", "2024-05-09",
    patagonia, ["Legislatura de Neuquén"], dic(lengua, 2024), al[3], [marta, julieta]),
  salida("cancelada", "educacion fisica", "Jornada de trekking (cancelada)", "2024-08-22", "2024-08-23",
    patagonia, ["Cerro Chapelco"], dic(edFisica, 2024), al[4], [lucas, marta]),
  salida("finalizada", "fin de curso", "Cierre de ciclo lectivo 2024", "2024-11-18", "2024-11-22",
    andesMar, ["Villa La Angostura"], dic(csSociales, 2024), al[5], [mariana, marcela])
]);

// ---------- Verificación rápida ----------
print("empleado: "    + db.empleado.countDocuments());     // 10
print("materia: "     + db.materia.countDocuments());      // 6
print("alumno: "      + db.alumno.countDocuments());       // 25
print("intervencion: "+ db.intervencion.countDocuments()); // 10
print("salida: "      + db.salida.countDocuments());       // 10
