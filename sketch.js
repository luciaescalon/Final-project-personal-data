let table;
let entries = []; // one AppEntry object per row of the csv

let canvas;

// the three language choices that appear in the csv
let choices = ["english", "spanish", "both"];

// false = intro screen, true = game
let started = false;


async function setup() {
  canvas = createCanvas(windowWidth, windowHeight);
  canvas.position(0, 0);
  canvas.style("z-index", "-1");
  textFont("Helvetica"); // style: cleaner font

  table = await loadTable("data.csv", ",", "header");

  for (let i = 0; i < table.getRowCount(); i++) {
    let name = table.getString(i, "apps");
    let language = table.getString(i, "language");
    let minutes = table.getNum(i, "minutes spent");
    let logo = await loadImage("logos/" + name.toLowerCase().replace(" ", "") + ".jpg");

    // create a new AppEntry object (see the class object below) and injects the information 
    // for each CSV entry into each one and stores (pushes) each new object in the "entries" array
    entries.push(new AppEntry(name, language, minutes, logo, i));
  }

 

  placeEntries();

  // hide the buttons until the game starts
  let allButtons = selectAll("button");
  for (let i = 0; i < allButtons.length; i++) {
    allButtons[i].hide();
  }
}

// click anywhere on the intro screen to start the game
function mousePressed() {
  if (started == false) {
    started = true;
    let allButtons = selectAll("button");
    for (let i = 0; i < allButtons.length; i++) {
      allButtons[i].show();
    }
  }
}

// spread every entry evenly across the page
function placeEntries() {
  for (let i = 0; i < entries.length; i++) {
    entries[i].updatePosition(entries.length);
  }
}

// re-space everything if the browser window changes size
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  placeEntries();
}

function draw() {
  // intro screen
  if (started == false) {
    background(230, 238, 250);
    noStroke();
    fill(30, 45, 80);
    textAlign(CENTER);
    textStyle(BOLD);
    textSize(40);
    text("Two Languages, One Phone", width / 2, 120);
    textStyle(NORMAL);
    textSize(20);
    textLeading(30);
    text("I am bilingual in my everyday life. I come from El Salvador and Spanish is my first language, but I have been in an American school since I was 3 years old. I have been speaking English ever since, so both languages are part of my everyday life, even on my phone. Can you guess which language I use in each app?", width / 2 - 300, 180, 600);

    // style: "click to begin" inside a rounded pill
    fill(74, 111, 165);
    rect(width / 2 - 90, 445, 180, 50, 25);
    fill(255);
    textSize(22);
    text("click to begin", width / 2, 478);
    return;
  }

  background(230, 238, 250);
  textAlign(CENTER);
  textSize(14);



  for (let i = 0; i < entries.length; i++) {
    entries[i].display();
  }

  // running score
  let correct = 0;
  let answered = 0;
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].answer !== "") {
      answered++;
      if (entries[i].answer === entries[i].language) correct++;
    }
  }
  fill(30, 45, 80);
  textAlign(LEFT);
  textStyle(BOLD);
  textSize(16);
  text("score: " + correct + " / " + answered + " answered (" + entries.length + " apps)", 20, 320);
  textStyle(NORMAL);

  // if you get 5 wrong, show the end screen
  if (answered - correct >= 5) {
    removeElements();
    background(252, 232, 236);
    fill(150, 30, 60);
    textAlign(CENTER);
    textStyle(BOLD);
    textSize(40);
    text("5 wrong answers!", width / 2, 120);
    textStyle(NORMAL);
    fill(30, 45, 80);
    textSize(20);
    text("Being bilingual can sometimes be hard and confusing. Refresh the page to try again.", width / 2 - 300, 180, 600);
  }

  // if you get them all correct, show the winning screen
  if (correct == entries.length) {
    removeElements();
    background(232, 246, 236);
    fill(30, 120, 70);
    textAlign(CENTER);
    textStyle(BOLD);
    textSize(40);
    text("You got them all right!", width / 2, 120);
    textStyle(NORMAL);
    fill(30, 45, 80);
    textSize(20);
    text("Now you understand the complexity of being bilingual. Refresh the page to play again.", width / 2 - 300, 180, 600);
  }

}



// ---------------------------------------------
// AppEntry: one app from the csv
// holds its name, logo, language, minutes,
// its three buttons, and the player's answer
// ---------------------------------------------
// this is a more complex object type, the class AppEntry has it's own functions
// that can be called in draw. 
class AppEntry {
  constructor(name, language, minutes, logo, index) {
    this.name = name;
    this.language = language.trim().toLowerCase(); // csv has stray spaces ("both ")
    this.minutes = minutes;
    this.logo = logo;

    this.index = index;     // position in the row (0, 1, 2, ...)
    this.x = 0;             // center x, set by updatePosition()

    this.answer = "";       // what the player picked
    this.feedback = "";     // "correct!" or "nope"
    this.buttons = [];

    this.makeButtons();
  }

  // function that created the button
  makeButtons() {
    for (let j = 0; j < choices.length; j++) { //how many choices are there from the choices array above
      let choice = choices[j];
      let b = createButton(choice);
      b.size(70, 24);
      // arrow function keeps "this" pointing at this AppEntry
      b.mousePressed(() => this.check(choice));
      this.buttons.push(b);
    }
  }

  // split the page width into equal slots, one per entry,
  // and put this entry in the middle of its slot
  updatePosition(total) {
    let slotWidth = width / total;
    this.x = slotWidth * this.index + slotWidth / 2;

    for (let j = 0; j < this.buttons.length; j++) {
      this.buttons[j].position(this.x - 35, 150 + j * 28);
    }
  }


 //check to see what choice was made
  check(choice) {
    // only one choice per app
    if (this.answer !== "") {
      return;
    }

    this.answer = choice;
    if (choice === this.language) {
      this.feedback = "correct!";
    } else {
      this.feedback = "nope, it's " + this.language;
    }
  }

  //display the entries in draw
  display() {
    // style: white rounded card behind each app
    noStroke();
    fill(255);
    rect(this.x - 45, 40, 90, 245, 14);

    image(this.logo, this.x - 30, 50, 60, 60);

    fill(30, 45, 80);
    textStyle(BOLD);
    text(this.name, this.x, 132);
    textStyle(NORMAL);

    // show the result under the buttons
    if (this.feedback !== "") {
      if (this.answer === this.language) {
        fill(40, 150, 90);
      } else {
        fill(210, 60, 60);
      }
      text(this.feedback, this.x, 250);

      // if the answer is correct, show the minutes spent
      if (this.answer === this.language) {
        text(this.minutes + " minutes", this.x, 268);
      }
    }
  }
}