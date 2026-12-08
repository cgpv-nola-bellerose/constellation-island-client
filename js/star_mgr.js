/**
* Le star manager gère tout ce qui se passe au niveau des étoiles à l'interne.
*/



CACHE = window.cache



setInterval(() => {

  CACHE.stars.forEach(s => {

    //si entrain de bouger, calculer la position exacte.
    if (s.state.display_name === "Moving") {
      const start = s.state.start
      const arrival = s.state.arrival

      if (arrival.time <= Date.now()) {
        pos = arrival.pos
      } else {
        const endTimeZero = arrival.time - start.time
        const nowTimeZero = Date.now() - start.time
        const t = (nowTimeZero) / (endTimeZero)

        let x = ((arrival.pos.x - start.pos.x) * t) + start.pos.x //lerp du x
        let y = ((arrival.pos.y - start.pos.y) * t) + start.pos.y //lerp du y

        s.position = {x:x, y:y}
      }
    }



  })
}, CACHE.refreshRate)

function displayStarInfo(uuid) {
  let s = CACHE.stars.find(s => s.uuid === uuid)

}
