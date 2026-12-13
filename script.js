const button = document.getElementById("clickMe");
const message = document.getElementById("message");

let clicks = 0;

button.addEventListener("click", () => {
  clicks += 1;
  message.textContent =
    clicks === 1 ? "You clicked the button 1 time." : `You clicked the button ${clicks} times.`;
});
