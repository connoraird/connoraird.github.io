const particleScriptUrl = document.currentScript.src;

function choose_particles_config() {
  let config = "default.json";

  let date = new Date();
  let month = date.getMonth();
  let day = date.getDate();

  // Winter in December
  if (month == 11) {
    config = "winter.json";
  }
  // New Year
  if ((month == 11 && day == 31) || (month == 0 && day == 1)) {
    config = "new-year.json";
  }

  return new URL(config, particleScriptUrl).href;
}

document.addEventListener("DOMContentLoaded", function () {
  let config_file = choose_particles_config();

  tsParticles
    .loadJSON("tsparticles", config_file)
    .then((container) => {
      console.log("callback - tsparticles config loaded");
    })
    .catch((error) => {
      console.error(error);
    });
});
