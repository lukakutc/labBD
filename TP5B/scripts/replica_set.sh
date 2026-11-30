podman network create lbd_mongo

podman run -d --name mongo1 --network lbd_mongo -p 27017:27017 docker.io/library/mongo:7 --replSet escuela_neuquen --bind_ip_all 
podman run -d --name mongo2 --network lbd_mongo docker.io/library/mongo:7 --replSet escuela_neuquen --bind_ip_all 
podman run -d --name mongo3 --network lbd_mongo docker.io/library/mongo:7 --replSet escuela_neuquen --bind_ip_all 

#quisimos revisar que esten todos los pods creados
podman ps

podman exec -it mongo1 mongosh --eval 'rs.initiate({ _id: "escuela_neuquen", members: [ { _id: 0, host: "mongo1:27017" }, { _id: 1, host: "mongo2:27017" }, { _id: 2, host: "mongo3:27017" }  ]  })'

podman exec -it mongo1 mongosh --eval 'rs.status().members.map(m => m.name + " " + m.stateStr)'
