import { quizData } from "./data.js";

let currentQuestion = 0;

function loadQuestion() {
  const questionElement = document.getElementById("question");
  const optionElement = document.getElementById("option");

  questionElement.textContent = quizData[currentQuestion].question;

  optionElement.innerHTML = "";
  ["a", "b", "c", "d"].forEach((key) => {
    const buttons = document.createElement("button");
    buttons.textContent = quizData[currentQuestion][key];
    buttons.onclick = () => checkAns(key);
    optionElement.appendChild(buttons);
  });
}

function checkAns(selected) {
  const correctansdiv = document.getElementById("correctans");
  const corrected = quizData[currentQuestion].correct;
  if (selected == corrected) {
    correctansdiv.textContent = "congrats | right answer";
  } else {
    correctansdiv.textContent = "sorry | wrong answer";
  }

  currentQuestion++;
if (currentQuestion < quizData.length) {
  loadQuestion();
} else {
  const ansstatus= document.getElementById("ans-status");
  ansstatus.textContent = "quiz completed :) || no more questions";
}
}

// go to next question



loadQuestion();
