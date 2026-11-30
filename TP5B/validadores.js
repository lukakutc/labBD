//------------------------------ Coleccion EMPLEADO ------------------------------------

use escuela_neuquen

db.createCollection("empleado", {
   validator: {
      $and: [
         {$jsonSchema: { 
            bsonType: "object",
            required: ["tipo_doc", "nro_doc", "nombre", "apellido", "domicilio", "fecha_nacimiento", "fecha_ingreso", "telefono", "tipo_empleado"],
            properties: {
               tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
               nro_doc: {bsonType: "string"},
               nombre: {bsonType: "string"},
               apellido: {bsonType: "string"},
               domicilio: {bsonType: "string"},
               nacionalidad: {bsonType: "string"},
               fecha_nacimiento: {bsonType: "date"},
               fecha_ingreso: {bsonType: "date"},
               titulo_habilitante: {bsonType: "string"},
               telefono: {bsonType: "string"},
               email: {bsonType: "string"},
               tipo_empleado: {bsonType: "string", enum: ["Docente", "Asesor Pedagogico"]},
               matricula: {bsonType: "string"},
               cargos: {
                  bsonType: "array",
                  items: {
                     bsonType: "object",
                     required: ["nombre_cargo", "cantidad_horas", "fecha_ini"],
                     properties: {   
                        nombre_cargo: {bsonType: "string"},
                        cantidad_horas: {bsonType: "int", minimum: 0, maximum: 40}, 
                        descripcion_cargo: {bsonType: "string"}, 
                        fecha_ini: {bsonType: "date"},
                        fecha_fin: {bsonType: "date"}
                     }
                  }
               }
            },
            oneOf: [
            {
               properties: { tipo_empleado: { enum: ["Docente"] } },
               required: ["cargos"],
               not: { required: ["matricula"] }
            }, 
            {
               properties: { tipo_empleado: { enum: ["Asesor Pedagogico"] } },
               required: ["matricula"],
               not: { required: ["cargos"] }
            },
            ]
         } },
         {$expr: {
            $gt: ["$fecha_ingreso", "$fecha_nacimiento"]
         } },
         {$expr: {
            $allElementsTrue: {
               $map: {
                  input: { $ifNull: ["$cargos", []] },
                  as: "c",
                  in: {
                     $or: [
                        { $eq: [{ $type: "$$c.fecha_fin" }, "missing"] },
                        { $gt: ["$$c.fecha_fin", "$$c.fecha_ini"] }
                     ]
                  }
               }
            }
         }}
      ]
   },
   validationAction: "error"
})

//CREACION DE INDICE DE CLAVE NATURAL:
db.empleado.createIndex({tipo_doc: 1, nro_doc: 1}, { unique: true })


//------------------------------ FIN COLECCION EMPLEADO ------------------------------------


//------------------------------ Coleccion MATERIA ------------------------------------
//use escuela_neuquen

db.createCollection("materia", {
    validator: { $jsonSchema: {
        bsonType: "object",
        required: ["nombre", "anio_academico"],
        properties: {
           nombre: {bsonType: "string"},
           descripcion: {bsonType: "string"},
           anio_academico: {bsonType: "int", minimum: 1, maximum: 5},
           area: {
              bsonType: "object",
              required: ["nombre_area"],
              properties: {
                 nombre_area: {bsonType: "string"},
                 descripcion: {bsonType: "string"},
                 coordinador: {
                    bsonType: "object",
                    required: ["_id", "tipo_doc", "nro_doc", "nombre", "apellido"],
                    properties: {
                       _id: {bsonType: "objectId"},
                       tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
                       nro_doc: {bsonType: "string"},
                       nombre: {bsonType: "string"},
                       apellido: {bsonType: "string"}
                    }
                 }
              }
           },
           dictados: {
              bsonType: "array",
              items: {
                 bsonType: "object",
                 required: ["ciclo_lectivo", "seccion",  "turno", "docente"],
                 properties: {
                    ciclo_lectivo: {bsonType: "int", minimum: 1900, maximum: 3000},
                    seccion: {bsonType: "string", enum: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]},
                    turno: {bsonType: "string", enum: ["Mañana", "Tarde", "Noche"]},
                    docente: {
                       bsonType: "object",
                       required: ["_id", "tipo_doc", "nro_doc", "nombre", "apellido"],
                       properties: {
                          _id: {bsonType: "objectId"},
                          tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
                          nro_doc: {bsonType: "string"},
                          nombre: {bsonType: "string"},
                          apellido: {bsonType: "string"}
                       }
                    }
                 }
              }
           }
       }
    } },
    validationAction: "error"
})

//CREACION DE INDICE DE CLAVE NATURAL:

db.materia.createIndex({nombre: 1, anio_academico: 1}, { unique: true })


//------------------------------ FIN COLECCION MATERIA ------------------------------------


//------------------------------ Coleccion ALUMNO ------------------------------------
//use escuela_neuquen

db.createCollection("alumno", {
   validator: {
      $and: [
         {$jsonSchema: { 
            bsonType: "object",
            required: ["tipo_doc", "nro_doc", "nombre", "apellido", "fecha_nacimiento", "fecha_ingreso"],
            properties: {
               tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
               nro_doc: {bsonType: "string"},
               nombre: {bsonType: "string"},
               apellido: {bsonType: "string"},
               domicilio: {bsonType: "string"},
               nacionalidad: {bsonType: "string"},
               fecha_nacimiento: {bsonType: "date"},
               fecha_ingreso: {bsonType: "date"},
               fecha_egreso: {bsonType: "date"},
               cursos: {
                  bsonType: "array",
                  items: {
                     bsonType: "object",
                     required: ["ciclo_lectivo", "anio_academico", "seccion", "turno"],
                     properties: {
                        ciclo_lectivo: {bsonType: "int", minimum: 1900, maximum: 3000},
                        anio_academico: {bsonType: "int", minimum: 1, maximum: 5},
                        seccion: {bsonType: "string", enum: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]},
                        turno: {bsonType: "string", enum: ["Mañana", "Tarde", "Noche"]}
                     }
                  }
               },
               tutores: {
                  bsonType: "array",
                  items: {
                     bsonType: "object",
                     required: ["tipo_doc", "nro_doc", "nombre", "apellido", "domicilio", "telefono"],
                     properties: {
                        tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
                        nro_doc: {bsonType: "string"},
                        nombre: {bsonType: "string"},
                        apellido: {bsonType: "string"},
                        domicilio: {bsonType: "string"},
                        fecha_nacimiento: {bsonType: "date"},
                        telefono: {bsonType: "string"},
                        email: {bsonType: "string"},
                        parentesco: {bsonType: "string"}
                     }
                  }
               },
               condiciones_salud: {
                  bsonType: "array",
                  items: {
                     bsonType: "object",
                     required: ["nombre_condicion"],
                     properties: {
                        nombre_condicion: {bsonType: "string"},
                        descripcion: {bsonType: "string"},
                     }
                  }
               },
               acompaniantes: {
                  bsonType: "array",
                  items: {
                     bsonType: "object",
                     required: ["tipo_doc", "nro_doc", "nombre", "apellido", "domicilio", "telefono", "matricula", "titulo_habilitante", "fecha_ini"],
                     properties: {
                        tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
                        nro_doc: {bsonType: "string"},
                        nombre: {bsonType: "string"},
                        apellido: {bsonType: "string"},
                        domicilio: {bsonType: "string"},
                        telefono: {bsonType: "string"},
                        titulo_habilitante: {bsonType: "string"},
                        matricula: {bsonType: "string"},
                        fecha_ini: {bsonType: "date"},
                        fecha_fin: {bsonType: "date"}
                     }
                  }
               },
               cursadas: {
                  bsonType: "array",
                  items: {
                     bsonType: "object",
                     required: ["dictado"],
                     properties: {   
                        dictado: {
                           bsonType: "object",
                           required: ["materia_id", "nombre", "ciclo_lectivo", "seccion", "turno"],
                           properties: {  
                              materia_id: {bsonType: "objectId"},
                              nombre: {bsonType: "string"}, 
                              ciclo_lectivo: {bsonType: "int", minimum: 1900, maximum: 3000},
                              seccion: {bsonType: "string", enum: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]},
                              turno: {bsonType: "string", enum: ["Mañana", "Tarde", "Noche"]}                        
                           }
                        },
                        calificaciones: {
                           bsonType: "array",
                           items: {
                              bsonType: "object",
                              required: ["nota", "fecha", "tipo_calificacion", "tutores_notificados"],
                              properties: {
                                 nota: {bsonType: "number", minimum: 1, maximum: 10},
                                 fecha: {bsonType: "date"},
                                 tipo_calificacion: {bsonType: "string", enum: ["Primer trimestre", "Segundo trimestre", "Tercer trimestre", "Diciembre", "Febrero", "Previa", "Nota final"]},
                                 tutores_notificados: {
                                    bsonType: "array",
                                    items: {
                                       bsonType: "object",
                                       required: ["tipo_doc", "nro_doc"],
                                       properties: {
                                          tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
                                          nro_doc: {bsonType: "string"},
                                       }
                                    }   
                                 }
                              }
                           }
                        }
                     }
                  }
               }
            },
         } },
         {$expr: {
            $and: [
               { $gt: ["$fecha_ingreso", "$fecha_nacimiento"] },
               { $or: [
                  { $eq: [{ $type: "$fecha_egreso" }, "missing"] },
                  { $gt: ["$fecha_egreso", "$fecha_ingreso"] }
               ]}
            ]
         } },
         {$expr: {
            $allElementsTrue: {
               $map: {
                  input: { $ifNull: ["$acompaniantes", []] },
                  as: "ac",
                  in: {
                     $or: [
                        { $eq: [{ $type: "$$ac.fecha_fin" }, "missing"] },
                        { $gt: ["$$ac.fecha_fin", "$$ac.fecha_ini"] }
                     ]
                  }
               }
            }
         }}
      ]
   },
   validationAction: "error"
})




//CREACION INDICE CLAVE NATURAL:

db.alumno.createIndex({tipo_doc: 1, nro_doc: 1}, { unique: true })


//------------------------------ FIN COLECCION ALUMNO ------------------------------------


//------------------------------ Coleccion INTERVENCION ------------------------------------
//use escuela_neuquen

db.createCollection("intervencion", {
    validator: { $jsonSchema: {
        bsonType: "object",
        required: ["motivo", "fecha", "gravedad", "alumno", "asesor"],
        properties: {
           motivo: {bsonType: "string"},
           descripcion: {bsonType: "string"},
           fecha: {bsonType: "date"},
           gravedad: {bsonType: "string", enum: ["Baja", "Media", "Alta", "Muy alta"]},
           alumno: {
              bsonType: "object",
              required: ["_id", "tipo_doc", "nro_doc", "nombre", "apellido"],
              properties: {
                 _id: {bsonType: "objectId"},
                 tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
                 nro_doc: {bsonType: "string"},
                 nombre: {bsonType: "string"},
                 apellido: {bsonType: "string"}
              }
           },
           tutor: {
              bsonType: "array",
              items: {
                 bsonType: "object",
                 required: ["tipo_doc", "nro_doc",  "nombre", "apellido"],
                 properties: {
                    tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
                    nro_doc: {bsonType: "string"},
                    nombre: {bsonType: "string"},
                    apellido: {bsonType: "string"}
                 }
              }
           },
           asesor: {
              bsonType: "object",
              required: ["_id", "tipo_doc", "nro_doc", "nombre", "apellido"],
              properties: {
                 _id: {bsonType: "objectId"},
                 tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
                 nro_doc: {bsonType: "string"},
                 nombre: {bsonType: "string"},
                 apellido: {bsonType: "string"}
              }
           }
        }
     }
   },
   validationAction: "error"
})


//------------------------------ FIN COLECCION INTERVENCION ------------------------------------


//------------------------------ Coleccion SALIDA ------------------------------------
//use escuela_neuquen

db.createCollection("salida", {
    validator: { 
        $and: [
           {$jsonSchema: {
              bsonType: "object",
              required: ["estado", "tipo", "fecha_inicio", "fecha_fin"],
              properties: {
                 estado: {bsonType: "string", enum:["planificada", "en curso", "finalizada", "cancelada"]},
                 tipo: {bsonType: "string", enum: ["estudios", "educacion fisica", "fin de curso", "otros"]},
                 descripcion: {bsonType: "string"},
                 fecha_inicio: {bsonType: "date"},
                 fecha_fin: {bsonType: "date"},
                 transporte: {
                    bsonType: "object",
                    required: ["cuit", "nombre"],
                    properties: {
                       cuit: {bsonType: "string"},
                       nombre: {bsonType: "string"},
                       direccion: {bsonType: "string"},
                       telefono: {bsonType: "string"},
                       email: {bsonType: "string"},
                       cant_vehiculos: {bsonType: "int", minimum:0},
                       costo_total: {bsonType: "number", minimum:0}
                    }
                 },
                 lugares: {
                    bsonType: "array",
                    items: {
                       bsonType: "object",
                       required: ["lugar"],
                       properties: {
                          lugar: {bsonType: "string"}
                       }
                    } 
                 },
                 dictado: {
                    bsonType: "object",
                    required: ["materia_id","nombre","ciclo_lectivo","seccion","turno"],
                    properties: {
                       materia_id: {bsonType: "objectId"},
                       nombre: {bsonType: "string"},  //es el nombre de la materia
                       ciclo_lectivo: {bsonType: "int", minimum: 1900, maximum: 3000},
                       seccion: {bsonType: "string", enum: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]},
                       turno: {bsonType: "string", enum: ["Mañana", "Tarde", "Noche"]}
                    }
                 },
                 participantes: {
                    bsonType: "array",
                    items: {
                       bsonType: "object",
                       required: ["_id", "tipo_doc", "nro_doc", "nombre", "apellido"],
                       properties: {
                          _id: {bsonType: "objectId"},                          
                          tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
                          nro_doc: {bsonType: "string"},
                          nombre: {bsonType: "string"},
                          apellido: {bsonType: "string"}
                       }
                    }
                 },
                 acompaniantes: {
                    bsonType: "array",
                    items: {
                       bsonType: "object",
                       required: ["_id", "tipo_doc", "nro_doc", "nombre", "apellido"],
                       properties: {
                          _id: {bsonType: "objectId"},
                          tipo_doc: {bsonType: "string", enum: ["DNI", "LE", "LC"]},
                          nro_doc: {bsonType: "string"},
                          nombre: {bsonType: "string"},
                          apellido: {bsonType: "string"}
                          }
                        }
                     }
                  }
               } },
               {$expr: {
                  $gte: ["$fecha_fin", "$fecha_inicio"]
               } }
          ]
    },
    validationAction: "error"
})


//------------------------------ FIN COLECCION SALIDA ------------------------------------
