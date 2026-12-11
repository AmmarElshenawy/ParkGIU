var areaBox = document.getElementById("area");
var driverBox = document.getElementById("driver");
var timeBox = document.getElementById("time");
var seatsBox = document.getElementById("seats");
var message = document.getElementById("msg");
var board = document.getElementById("board");
var myBoard = document.getElementById("myBoard");

var demoId = 1;
var removeId = 0;

var rides = JSON.parse(localStorage.getItem("pg_rides")) || [
  { id: 1, area: "New Cairo", time: "05:15", seats: 3, who: "Ammar", joined: false }
];

function showBox(id) {
  document.getElementById(id).classList.remove("hidden");
}

function hideBox(id) {
  document.getElementById(id).classList.add("hidden");
}

function saveRides() {
  localStorage.setItem("pg_rides", JSON.stringify(rides));
}

function rideCard(ride) {
  var seatsText = ride.seats + " seats available";
  if (ride.seats === 0) {
    seatsText = '<span class="tag full">Full</span>';
  }
  if (ride.joined) {
    seatsText = seatsText + " · You joined";
  }

  var button = '<button class="btn sm" onclick="joinRide(' + ride.id + ')">Join ride</button>';
  if (ride.seats === 0) {
    button = '<button class="btn sm" disabled>Join ride</button>';
  }
  if (ride.id !== demoId) {
    button = '<button class="btn ghost sm" onclick="askToRemove(' + ride.id + ')">Remove ride</button>';
  }

  return '<div class="box"><h2>' + ride.area + " → GIU</h2><p>" + ride.time + " · " + ride.who + "</p><p>" + seatsText + "</p>" + button + "</div>";
}

function showRides() {
  var demoRides = rides.filter(function (ride) {
    return ride.id === demoId;
  });
  var myRides = rides.filter(function (ride) {
    return ride.id !== demoId;
  });

  board.innerHTML = demoRides.map(rideCard).join("");

  if (myRides.length === 0) {
    myBoard.innerHTML = "<p>You have not posted any rides.</p>";
  } else {
    myBoard.innerHTML = myRides.map(rideCard).join("");
  }
}

function joinRide(id) {
  var ride = rides.filter(function (r) {
    return r.id === id;
  })[0];

  if (id !== demoId) {
    return;
  }
  if (ride.joined) {
    message.textContent = "You already joined";
    return;
  }
  if (ride.seats < 1) {
    return;
  }

  ride.seats = ride.seats - 1;
  ride.joined = true;
  message.textContent = "";
  saveRides();
  showRides();

  document.getElementById("joinedText").textContent = ride.area + " → GIU · " + ride.time + " · " + ride.who + ". You have joined this ride.";
  showBox("joinedBox");
}

function askToRemove(id) {
  removeId = id;
  showBox("removeAsk");
}

function removeRide() {
  if (removeId !== demoId) {
    rides = rides.filter(function (r) {
      return r.id !== removeId;
    });
    saveRides();
    showRides();
  }
  message.textContent = "";
  hideBox("removeAsk");
}

function postRide() {
  var area = areaBox.value.trim().replace(/[<>&"']/g, "");
  var driver = driverBox.value.trim().replace(/[<>&"']/g, "");
  var time = timeBox.value;
  var seats = seatsBox.value;

  if (area === "" || time === "") {
    message.textContent = "Enter an area and time";
    return;
  }
  if (!/^[1-6]$/.test(seats)) {
    message.textContent = "Seats must be between 1 and 6";
    return;
  }
  if (driver === "") {
    driver = "You";
  }

  rides.unshift({ id: Date.now(), area: area, time: time, seats: Number(seats), who: driver, joined: false });
  saveRides();
  message.textContent = "";
  showRides();

  document.getElementById("postedText").textContent = area + " → GIU · Departure: " + time + " · " + seats + " seats. The ride has been added to the board.";
  showBox("postedBox");
}

document.getElementById("post").onclick = postRide;
showRides();
