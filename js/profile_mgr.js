CACHE = window.cache

async function login(username, password) {
  if (!username) username = document.getElementById("i-login-username").value
  if (!password) password = document.getElementById("i-login-password").value

  send("login",{
      username: username,
      password: password
  })

  let res = await ws_listen("login")
  if (res.type === "error") return client_error(res.payload)
  CACHE.user = res.payload
  refreshProfile()
  client_success("Login successful!")

  localStorage.setItem("username", username)
  localStorage.setItem("password", password)
}

async function logout() {
  localStorage.removeItem("username")
  localStorage.removeItem("password")
  CACHE.user = undefined
  refreshProfile()
  client_success("You are disconnected.")
}

async function validateLink() {
  let img_input = document.getElementById("i-img-link")
  let img_visualizer = document.getElementById("img-visualizer")
  let error_elem = document.getElementById("img-link-error")

  let link = img_input.value
  img_visualizer.setAttribute("src", "")
  error_elem.classList.add("hidden")

  let regexp = RegExp(/^https:\/\/(i\.pinimg\.com|i\.imgur\.com)[\w\-._~:/?#[\]@!$&'()*+,;=.]+$/)

  let valid = regexp.test(link)

  if (valid) {
    img_visualizer.setAttribute("src", link)
  } else {
    error_elem.innerText = "The provided link is not valid or not from a trusted source!"
    error_elem.classList.remove("hidden")
  }

}

async function register() {
  let username = document.getElementById("i-login-username").value
  let password = document.getElementById("i-login-password").value

  send("register",{
      username: username,
      password: password
  })
  let res = await ws_listen("login")
  if (res.type === "error") return client_error(res.payload)
  CACHE.user = res.payload
  refreshProfile()
  client_success("Login successful!")

  localStorage.setItem("username", username)
  localStorage.setItem("password", password)
}

async function updateProfile() {
  console.log("updating profile")
  let imageLink = document.getElementById("i-img-link").value
  let constellation = document.getElementById("i-constellation").value
  let quote = document.getElementById("i-quote").value

  send("update", {
    type: "user",
    uuid: CACHE.user.uuid,
    sprite: imageLink,
    constellation: constellation,
    quote: quote
  })

  let res = await ws_listen("login")
  console.log("received new profile info.")
  if (res.type === "error") return client_error(res.payload)
  CACHE.user = res.payload
  refreshProfile()
}
