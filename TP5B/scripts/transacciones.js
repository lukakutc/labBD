// Ejercicio 1: escritura replicada. Insertamos un documento de INTERVENCION y lo leemos desde el nodo mongo2, que es réplica.

const al = db.alumno.findOne({ tipo_doc: "DNI", nro_doc: "52100303" })
const as = db.empleado.findOne({ tipo_doc: "DNI", nro_doc: "24212223" })

db.intervencion.insertOne(
   {motivo: "Rotura de una ventana", descripcion: "Sanción y trabajo con la familia", fecha: new Date("2026-11-30"), gravedad: "Alta", alumno: {_id: al._id, tipo_doc: "DNI", nro_doc: "52100303", nombre: "Julia", apellido: "Navarro"} , tutor: [{ tipo_doc: "DNI", nro_doc: "22100303", nombre: "Jorge", apellido: "Navarro"}], asesor: {_id: as._id, tipo_doc: "DNI", nro_doc: "24212223", nombre: "Mónica", apellido: "Villalba"}
   },
   {writeConcern: {w: "majority"}}
)


//Ahora en otra terminal:

podman exec -it mongo2 mongosh

use escuela_neuquen

db.intervencion.find(
    { "alumno.tipo_doc": "DNI", "alumno.nro_doc": "52100303",
      motivo: "Rotura de una ventana"}
)



// Ejercicio 2: Caída del nodo mongo1, analisis de que nodo toma el lugar del primario, y reinicio del nodo mongo1.
/*
Para este ejercicio vamos a usar dos terminales en simultáneo, llamadas terminal1 (para el nodo mongo1) y terminal2 (para el nodo mongo2).
*/
//terminal 1
podman stop mongo1
// terminal 2
podman exec -it mongo2 mongosh --eval 'rs.status()'
// terminal 2
podman exec -it mongo2 mongosh --eval 'rs.status()'
// terminal 1
podman start mongo1



// Ejercicio 3: Perdida de la mayoria de nodos, de manera que no se alcanza el quorum.

podman stop mongo1
podman stop mongo3


//luego, en una terminal, en el nodo mongo2, ejecutar:
podman exec -it mongo2 mongosh --eval 'rs.status()'

const al = db.alumno.findOne({ tipo_doc: "DNI", nro_doc: "52100301" })
const as = db.empleado.findOne({ tipo_doc: "DNI", nro_doc: "27242526" })

db.intervencion.insertOne(
   {motivo: "Escupir en el aula", descripcion: "Sanción y trabajo con la familia", fecha: new Date("2026-11-30"), gravedad: "Baja", alumno: {_id: al._id,tipo_doc: "DNI", nro_doc: "52100301", nombre: "Agustina", apellido: "Romero"}, asesor: {_id: as._id, tipo_doc: "DNI", nro_doc: "27242526", nombre: "Raúl", apellido: "Quiroga"}
   }
)



// Ejercicio 4: Transacciones:

//Transacción con ERROR que hace ROLLBACK: Insertamos un empleado de tipo = Docente, y lo insertamos como acompañante en una salida programada para el 02/12/2026, pero su tipo_doc es 'NI', que es inválido.

const bd = sesion.getDatabase("escuela_neuquen")
sesion.startTransaction({ readConcern: {level: "snapshot"}, writeConcern: {w: "majority"} })

try{
   bd.empleado.insertOne({
      tipo_doc: "DNI", nro_doc: "40123454", nombre: "Juan", apellido: "Perez Lopez", domicilio: "Calle Los Sauces 101, Neuquén", nacionalidad: "Argentina", fecha_nacimiento: new Date("1998-04-12"), fecha_ingreso: new Date("2026-02-01"), titulo_habilitante: "Profesor de Educación Física", telefono: "2994990099", email: "juan.plopez@escuela.edu.ar", tipo_empleado: "Docente", cargos: [{nombre_cargo: "profesor suplente", cantidad_horas: 15, descripcion_cargo: "Suplente de Educación Física", fecha_ini: new Date("2026-02-01")}]
   })

   const sa = bd.salida.findOne({ estado: "planificada", tipo: "fin de curso", descripcion: "Viaje de fin de curso de 5to año"})
   const em = bd.empleado.findOne({tipo_doc: "DNI", nro_doc: "40123454"})

   bd.salida.updateOne({_id: sa._id}, {$push: {acompaniantes: {_id: em._id, tipo_doc: "NI", nro_doc: "40123454", nombre: "Juan", apellido: "Perez Lopez"}} }    
   )
   
   sesion.commitTransaction()
   print("COMMIT EXITOSO.")
}catch (e) {
   print("ERROR: " + e + ". Se hace ROLLBACK.")
   sesion.abortTransaction()
}finally {
   sesion.endSession()
}

//CONSULTAMOS EL EMPLEADO INGRESADO, PARA CORROBORAR QUE NO ESTÁ

db.empleado.find({nro_doc:"40123454"})

//Transacción con commit EXITOSO: Insertamos un empleado de tipo = Docente, y lo insertamos como acompañante en una salida programada para el 02/12/2026, esta vez con tipo_doc: 'DNI', que es correcto.

const sesion = db.getMongo().startSession()
const bd = sesion.getDatabase("escuela_neuquen")
sesion.startTransaction({ readConcern: {level: "snapshot"}, writeConcern: {w: "majority"} })

try{
   bd.empleado.insertOne({
      tipo_doc: "DNI", nro_doc: "40123454", nombre: "Juan", apellido: "Perez Lopez", domicilio: "Calle Los Sauces 101, Neuquén", nacionalidad: "Argentina", fecha_nacimiento: new Date("1998-04-12"), fecha_ingreso: new Date("2026-02-01"), titulo_habilitante: "Profesor de Educación Física", telefono: "2994990099", email: "juan.plopez@escuela.edu.ar", tipo_empleado: "Docente", cargos: [{nombre_cargo: "profesor suplente", cantidad_horas: 15, descripcion_cargo: "Suplente de Educación Física", fecha_ini: new Date("2026-02-01")}]
   })

   const sa = bd.salida.findOne({ estado: "planificada", tipo: "fin de curso", descripcion: "Viaje de fin de curso de 5to año"})
   const em = bd.empleado.findOne({tipo_doc: "DNI", nro_doc: "40123454"})

   bd.salida.updateOne({_id: sa._id}, {$push: {acompaniantes: {_id: em._id, tipo_doc: "DNI", nro_doc: "40123454", nombre: "Juan", apellido: "Perez Lopez"}} }    
   )
   
   sesion.commitTransaction()
   print("COMMIT EXITOSO")
}catch (e) {
   print("ERROR: " + e + ". Se hace ROLLBACK")
   sesion.abortTransaction()
}finally {
   sesion.endSession()
}

// CONSULTAMOS EL EMPLEADO INGRESADO, PARA CORROBORAR QUE SÍ ESTÁ

db.empleado.find({nro_doc:"40123454"})

// Consultamos para verificar la modificación a la salida.

db.salida.findOne({ estado: "planificada", tipo: "fin de curso", descripcion: "Viaje de fin de curso de 5to año"})
