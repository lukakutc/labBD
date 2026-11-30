// Consulta 1: Seleccionar todas las salidas con estado="cancelada" hace mas de 1 año.

const limite = new Date()
limite.setFullYear(limite.getFullYear() - 1)

db.salida.find(
   { estado: "cancelada" , fecha_inicio: { $lte: limite } }
)



// Consulta 2: Seleccionar empleados de tipo= "Docentes" cuyo nombre comience con "M" y que hayan nacido antes del año 2000.

const fecha_umbral = new Date("2000-01-01")

db.empleado.find(
   {nombre: {$regex: "^M"}, tipo_empleado: "Docente", fecha_nacimiento: {$lt: fecha_umbral}}
)


// Consulta 3: Borrar salida con tipo= "fin de curso" de 5to año con fecha_inicio 02 de diciembre del 2026.

const fecha_actual = new Date()
const fecha_inf = new Date()
const fecha_sup = new Date()

fecha_inf.setDate(fecha_actual.getDate() - fecha_actual.getDay())
fecha_sup.setDate(fecha_inf.getDate() + 7)

db.salida.deleteOne(
   {tipo: "fin de curso", fecha_inicio: {$gte: fecha_inf, $lte: fecha_sup} }
)

// mostramos que ya no está el documento eliminado, al contar la cantidad de salidas en la semana que cumplen el criterio (antes de la eliminacion había solo 1, ahora no debe haber coincidencias):
const fecha_actual = new Date()
const fecha_inf = new Date()
const fecha_sup = new Date()

fecha_inf.setDate(fecha_actual.getDate() - fecha_actual.getDay())
fecha_sup.setDate(fecha_inf.getDate() + 7)

db.salida.aggregate([
   {$match: {
      tipo: "fin de curso", 
      fecha_inicio: {$gte: fecha_inf, $lte: fecha_sup}
   } },
   { $group: { 
      _id: {tipo: "fin de curso"}, 
      salidas: { $sum: 1 } 
   } }
])



// Consulta 4: Modificar la dirección y telefono de un empleado de tipo = "Docente".

db.empleado.find(
   {tipo_doc:  "DNI", nro_doc: "26111222"}   
)

db.empleado.updateOne(
   {tipo_doc:  "DNI", nro_doc: "26111222"},
   {$set: {domicilio: "Salta 60, Neuquén", telefono: "2994444444"} }  
)

db.empleado.find(
   {tipo_doc:  "DNI", nro_doc: "26111222"}   
)



// Consulta 5: Seleccionar datos de los alumnos (nombre, apellido, domicilio, fecha_nacimiento y fecha_ingreso) que tuvieron alguna intervención de gravedad media, alta o muy alta en el último año.

const limite = new Date()
limite.setFullYear(limite.getFullYear() - 1)

db.intervencion.aggregate([
   {$match: {
      gravedad: { $in: ["Media", "Alta", "Muy alta"]}, 
      fecha: {$gte: limite}
   } },
   { $group: { 
      _id: {tipo_doc: "$alumno.tipo_doc", nro_doc: "$alumno.nro_doc"}, 
      intervenciones: { $sum: 1 } 
   } },
   {$lookup: {
      from: "alumno",
      let: { t: "$_id.tipo_doc", n: "$_id.nro_doc" },
      pipeline: [ 
         { $match: { 
            $expr: { 
               $and: [ { $eq: ["$tipo_doc", "$$t"] }, { $eq: ["$nro_doc", "$$n"] } ] 
            }
         } }, 
         { $project: { _id: 1, nombre: 1, apellido: 1, domicilio: 1, fecha_nacimiento: 1, fecha_ingreso: 1 } } 
      ],
      as: "a"
    }},
    {$unwind: "$a" }, 
    {$project: { 
       _id: 1, intervenciones: 1, alumno: { $concat: ["$a.nombre", " ", "$a.apellido"]}, domicilio: "$a.domicilio", fecha_nacimiento: "$a.fecha_nacimiento", fecha_ingreso: "$a.fecha_ingreso"
    } }, 
])
