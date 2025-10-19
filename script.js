let btn = document.querySelector("#btn");
let content = document.querySelector("#content");
let voice = document.querySelector("#voice");

// Function to make Shifra speak
function speak(text) {
    let utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
}

// Greeting based on time
function wishMe() {
    let hours = new Date().getHours();
    if (hours >= 0 && hours < 12) speak("Good morning!");
    else if (hours >= 12 && hours < 17) speak("Good afternoon!");
    else speak("Good evening!");
}

// Greet on page load
window.addEventListener('load', () => {
    wishMe();
});

// Speech Recognition
let SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
    alert("Your browser does not support Speech Recognition. Please use Chrome or Edge.");
} else {
    let recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onstart = () => {
        voice.style.display = "block";
        console.log("Listening...");
    };

    recognition.onend = () => {
        voice.style.display = "none";
        console.log("Stopped listening");
    };

    recognition.onresult = (event) => {
        let transcript = event.results[0][0].transcript;
        console.log("User said:", transcript);
        content.innerText = transcript;
        takeCommand(transcript.toLowerCase());
    };

    btn.addEventListener("click", () => {
        recognition.start();
    });

    // Command handling
    function takeCommand(message) {
        // Greetings
        if (message.includes("hello") || message.includes("hi")) {
            speak("Hello! I am Shifra. How can I help you?");
        } else if (message.includes("how are you")) {
            speak("I am doing great, thank you! How about you?");
        } else if (message.includes("good morning") || message.includes("good afternoon") || message.includes("good evening")) {
            speak("Hello! Hope you are having a nice day.");
        }

        // Time & Date
        else if (message.includes("time")) {
            let time = new Date().toLocaleTimeString();
            speak("The current time is " + time);
        } else if (message.includes("date")) {
            let date = new Date().toLocaleDateString();
            speak("Today's date is " + date);
        }

        // Open websites
        else if (message.includes("open google")) {
            speak("Opening Google");
            window.open("https://www.google.com", "_blank");
        } else if (message.includes("open youtube")) {
            speak("Opening YouTube");
            window.open("https://www.youtube.com", "_blank");
        } else if (message.includes("open facebook")) {
            speak("Opening Facebook");
            window.open("https://www.facebook.com", "_blank");
        }

        // Weather dynamically
        else if (message.includes("weather")) {
            let city = extractCity(message);
            if (!city) city = "Bangalore"; // default city
            speak(`Fetching the weather for ${city}...`);
            fetchWeather(city);
        }

        // Simple jokes
        else if (message.includes("joke")) {
            const jokes = [
                "Why did the computer go to the doctor? Because it caught a virus!",
                "Why do programmers prefer dark mode? Because light attracts bugs!",
                "Why did the smartphone need glasses? Because it lost its contacts!"
            ];
            let joke = jokes[Math.floor(Math.random() * jokes.length)];
            speak(joke);
        }

        // Unknown commands
        else {
            speak("Sorry, I did not understand that. Can you please rephrase?");
        }
    }

    // Function to extract city from "weather in city" query
    function extractCity(message) {
        let regex = /weather in ([a-zA-Z ]+)/;
        let match = message.match(regex);
        if (match && match[1]) {
            return match[1].trim();
        }
        return null;
    }

    // Fetch weather using OpenWeatherMap API
    function fetchWeather(city) {
        const apiKey = "6a3c5bc651f107fc3f79d8c1ca380302"; // Replace with your OpenWeatherMap API key
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data.main) {
                    let temp = data.main.temp;
                    let desc = data.weather[0].description;
                    speak(`The current temperature in ${city} is ${temp} degrees Celsius with ${desc}`);
                } else {
                    speak(`Sorry, I could not get the weather information for ${city}.`);
                }
            })
            .catch(err => {
                console.log(err);
                speak("Sorry, there was an error fetching the weather.");
            });
    }
}
