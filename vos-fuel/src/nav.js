// Hash-Navigation von vos-fuel: Home = "#/", Seiten = "#/<key>" (key aus apps/fuel/routes.js oder "menu").
export function go(route) {
  window.location.hash = route === "home" ? "#/" : `#/${route}`;
}
