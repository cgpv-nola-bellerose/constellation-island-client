CACHE = window.cache
let ws = new WebSocket("ws://localhost:8080")
console.log("loading socket.")


function send(type, payload){
  ws.send(JSON.stringify({
    type:type,
    payload: payload
  }))
}


function ws_createStar (userId, name, constellationId, sprite){
  send("create", {
    type:"star",
    userId: userId,
    name: name,
    constellation: constellationId,
    sprite: sprite,
  })
}
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
let ws_message_collector = []
async function ws_listen(type, timeout_ms = 5000) {
  let start = Date.now()
  while (ws_message_collector.every(msg => msg.type !== type)) {
    await sleep(10)
    if (Date.Now > start + timeout_ms) {
      return {
        type: error,
        payload: "Request timed out. The server did not respond."
      }
    }
  }
  let index = ws_message_collector.findIndex(msg => msg.type === type)
  let obj = { ...ws_message_collector[index] }
  ws_message_collector.splice(index, 1)
  return obj
}

ws.addEventListener("message", event => {
  try {
    let data = JSON.parse(event.data)
    //console.log(data)
    switch (data.type) {
      case "update":
        switch (data.payload.type) {
          case "star":
            if (CACHE.stars.every(s => s.uuid !== data.payload.uuid)) {
              if (data.payload.full_object) { CACHE.stars.push(data.payload) }
            }
            else {
              let obj = data.payload
              let i = CACHE.stars.findIndex(s => s.uuid == obj.uuid)
              for (let k in obj) {
                CACHE.stars[i][k] = obj[k]
              }
            } break;
          case "constellation":
            if (CACHE.constellations.every(c => c.uuid !== data.payload.uuid)) {
              if (data.payload.full_object) { CACHE.constellations.push(data.payload) }
            } else {
              let obj = data.payload
              let i = CACHE.constellations.findIndex(c => c.uuid == obj.uuid)
              for (let k in obj) {
                CACHE.constellations[i][k] = obj[k]
              }
            } break;
          case "user":
            if (CACHE.users.every(u => u.uuid !== data.payload.uuid)) {
              CACHE.users.push(data.payload)
            } else {
              let obj = data.payload
              let i = CACHE.users.findIndex(u => u.uuid == obj.uuid)
              for (let k in obj) {
                CACHE.users[i][k] = obj[k]
              }
            } break;
        } break;
      case "error":
        if (typeof (data.payload) !== "string") {
          client_error("Unexpected event.")
          console.log(data.payload)
        }else client_error(data.payload); break
      default:
        ws_message_collector.push(data); break
    }
  }catch(e){console.log(e)}
})


ws.addEventListener("open", () => {
  console.log("Connection successful.")
})

ws.addEventListener("error", e => {
  console.log(`WS ERROR: ${e}`)
})

ws.addEventListener("close", e => {
  console.log("### WEBSOCKET CLOSED ###")
})
