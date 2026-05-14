let map;
let currentIndex = 0;
let scoreCorrect = 0;
let scoreIncorrect = 0;

// Uses JavaScript objects for locations and to set the boundry for users click
const locations = [
    {
        name: "Bayramian Hall",
        // Approximate coordinates for the area
        coords: { lat: 34.2403500771316, lng: -118.53129697473967},
        bounds: { north: 34.24069376749336, south: 34.239917694595064, east: -118.53014362484303, west: -118.53146058949248 }
    },
    {
        name: "The Matador Soccer Field",
        // Approximate coordinates for the area
        coords: { lat: 34.24266665255981, lng: -118.52528495467683},
        bounds: { north: 34.24381463910707, south: 34.24262399884971, east:  -118.52470897161321, west: -118.52592836032883 }
    },
    
    {
        name: "The University Student Union",
        // Approximate coordinates for the area
        coords: { lat: 34.24013131225041, lng: -118.5270495911721},
        bounds: { north: 34.24029834651929, south: 34.239760703782885, east:  -118.52670862690194, west: -118.52726427237924}
    },
    
    {
        name: "The Campus Store",
        // Approximate coordinates for the area
        coords: { lat: 34.23744042081477, lng: -118.52815630654177},
        bounds: { north: 34.23781890653081, south: 34.23697687981077, east: -118.52752873174934, west: -118.52876844916719}
    },
    
    {
        name: "The Library",
        // Approximate coordinates for the area
        coords: { lat: 34.2400680386487, lng: -118.52935652377174},
        bounds: { north:34.24041465523118, south: 34.23945675935671, east:  -118.52857225052726, west: -118.53007428756547}
    }
];

function initMap() {
    // Initialises  the map centered at CSUN
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 34.241, lng: -118.5290 },
        zoom: 16.6,
        //Turn off panning and zooming
        gestureHandling: "none",
        zoomControl: false,
        
        //removes the labels from the map
        styles: [
            {
                featureType: "poi",
                elementType: "labels",
                stylers: [{ visibility: "off" }]
            },
            {
                featureType: "transit",
                elementType: "labels",
                stylers: [{ visibility: "off" }]
            }
        ]
    })


    updateQuestion();

    //user double clicks to show location
    map.addListener("dblclick", (e) => {
        if (currentIndex < locations.length) {
            checkAnswer(e.latLng);
        }

if (currentIndex >= locations.length) {
    $("#reset-btn").show(); // Show the button when game is over
    handleScores(scoreCorrect); // Save the score
}

// Click event for the button
$("#reset-btn").on("click", function() {
    // Reset all variables
    currentIndex = 0;
    scoreCorrect = 0;
    scoreIncorrect = 0;
    
    // Clear feedback and the map
    $("#feedback-log").empty();
    $("#final-score").text("");
    $(this).hide();
    
    // Reinitialize the quiz
    updateQuestion();

    location.reload(); 
});
    
    });
}

function handleScores(correctCount) {
    let scores = JSON.parse(localStorage.getItem("mapQuizScores")) || [];
    
    // Add the new score (number of correct answers)
    scores.push(correctCount);
    
    // Sort highest number of correct answers first
    scores.sort((a, b) => b - a);
    
    // Keep top 5
    scores = scores.slice(0, 5);
    
    localStorage.setItem("mapQuizScores", JSON.stringify(scores));
    displayScores();
}

function displayScores() {
    // Use jQuery
    const scores = JSON.parse(localStorage.getItem("mapQuizScores")) || [];
    const scoreHtml = scores.map(s => `<li>${s} Correct</li>`).join("");
    $("#score-list").html(scoreHtml);
}

function updateQuestion() {
    if (currentIndex < locations.length) {
        $("#question-text").html(`<div class="location-prompt">Where is ${locations[currentIndex].name}?</div>`);
    } else {
        $("#question-text").hide();
        $("#final-score").text(`${scoreCorrect} Correct, ${scoreIncorrect} Incorrect`);
    }
}

function checkAnswer(clickedLatLng) {
    let loc = locations[currentIndex];
    
    // Check if clicked point is within the bounds
    let isCorrect = clickedLatLng.lat() <= loc.bounds.north && 
                    clickedLatLng.lat() >= loc.bounds.south &&
                    clickedLatLng.lng() <= loc.bounds.east &&
                    clickedLatLng.lng() >= loc.bounds.west;

    if (isCorrect) {
        scoreCorrect++;
        $("#feedback-log").append(`<div class="correct-msg">Your answer is correct!</div>`);
        showArea(loc.bounds, "green");
    } else {
        scoreIncorrect++;
        $("#feedback-log").append(`<div class="wrong-msg">Sorry wrong location.</div>`);
        showArea(loc.bounds, "red");
    }

    currentIndex++;
    updateQuestion();
}

function showArea(bounds, color) {
    let currentOpacity = 0;

    const rect = new google.maps.Rectangle({
        strokeColor: color,
        strokeOpacity: 0, // Start invisible
        strokeWeight: 2,
        fillColor: color,
        fillOpacity: 0,   //Start invisible
        map: map,
        bounds: bounds,
        clickable: false //nsures the rectangle doesnt block future clicks
    });

    //Add an animation effect so red/green fades in
    let fadeTimer = setInterval(() => {
        if (currentOpacity >= 0.35) {
            clearInterval(fadeTimer); // Stop when we reach the target opacity
        } else {
            currentOpacity += 0.01; // Increase opacity slightly
            rect.setOptions({
                fillOpacity: currentOpacity,
                strokeOpacity: currentOpacity * 2 // Make the border fade too
            });
        }
    }, 10);
}