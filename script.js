
// Javascript Code File

const MODEL_URL = "https://teachablemachine.withgoogle.com/models/NKJQTU1lu/";
// store the link to the trained model

let model;

async function loadModel() {
    model = await tmImage.load(
        MODEL_URL + "model.json",
        MODEL_URL + "metadata.json"
    );

    document.querySelector("#ai-status").textContent = "AI Model Loaded!";
}

loadModel();

console.log("RecycleRight is running!");

// Variables
const heading1 = document.querySelector("h1");
const paragraphs = document.querySelectorAll(".description");
const itemInput = document.querySelector(".item-input");
const camera = document.querySelector(".camera");
const photoButton = document.querySelector(".photo-button");
const canvas = document.querySelector(".snapshot");
const retakeButton = document.querySelector(".retake-button");
const analyzeButton = document.querySelector(".analyze-button");

const resultsCard = document.querySelector(".results-card");
const resultItem = document.querySelector(".result-item");
const resultStatus = document.querySelector(".results-status");
const resultMessage = document.querySelector(".results-message");

canvas.style.display = "none";
let cameraStream;
let photoTaken = false;

heading1.textContent = "Welcome to RecycleRight!";

// Select scan button
const scanButton = document.querySelector(".scan-button");

// Recycling information
const Info = {
    plastic: {
        recyclable: true,
        message: "Recycling just one plastic bottle saves enough energy to power a light bulb for 3 hours."
    },

    glass: {
        recyclable: true,
        message: "Rinse glass containers before putting them in the recycling bin."
    },

    metal: {
        recyclable: true,
        message: "Metal is valuable because it can often be recycled repeatedly without losing its useful properties."
    },

    paper: {
        recyclable: true,
        message: "Keep paper clean and dry before putting it in the recycling bin."
    }
};


// Scan button event listener
scanButton.addEventListener("click", function() {
    heading1.textContent = "Scanner Button Clicked!";
    paragraphs[0].textContent = "You have successfully scanned an item!";
    paragraphs[1].textContent = "Good work man";
});


// Update paragraph text
paragraphs.forEach(function(paragraph, index) {
    paragraph.textContent = "Description #" + (index + 1);
});


// Function to check items
scanButton.addEventListener("click", function() {
    let item = itemInput.value.trim().toLowerCase();

    if (item === "plastic") {
        heading1.textContent = "The item is Plastic";
        paragraphs[0].textContent = "Plastic detected!";
        paragraphs[1].textContent = "Check whether this type of plastic is recyclable.";

    } else if (item === "glass") {
        paragraphs[0].textContent = "Glass Detected!";
        paragraphs[1].textContent = "Glass may need to be separated from other recyclables.";

    } else if (item === "metal") {
        paragraphs[0].textContent = "Metal Detected!";
        paragraphs[1].textContent = "Metal needs to be safely recycled or disposed based on its type.";

    } else {
        heading1.textContent = "Unknown item";
        paragraphs[0].textContent = "We couldn't identify this item.";
        paragraphs[1].textContent = "Try scanning again.";
    }
});


// Start camera when scan button is clicked
scanButton.addEventListener("click", function() {
    startCamera();
});


// Capture photograph
photoButton.addEventListener("click", function() {
    const context = canvas.getContext("2d");

    context.drawImage(camera, 0, 0, 400, 300);

    canvas.style.display = "block";
    photoTaken = true;

    cameraStream.getTracks().forEach(function(track) {
        track.stop();
    });
});


// Start camera function
function startCamera() {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(function(stream) {
            cameraStream = stream;
            camera.srcObject = stream;
        });
}


// Retake photograph
retakeButton.addEventListener("click", function() {
    canvas.style.display = "none";
    photoTaken = false;
    startCamera();
});


// Analyze button
analyzeButton.addEventListener("click", async function() {

    if (photoTaken === false) {
        heading1.textContent = "No photo";
        paragraphs[0].textContent = "Please take a photo before analyzing";
        alert("No photo. Please take a photo before analyzing");
        return;
    }

    if (model === undefined) {
        heading1.textContent = "AI Model Loading...";
        paragraphs[0].textContent = "Please wait for the AI model.";
        return;
    }

    heading1.textContent = "Analyzing your item...";
    paragraphs[0].textContent = "AI is examining your photo.";
    paragraphs[1].textContent = "Please wait...";

    try {

        // Convert captured canvas into a JPEG data URL
        const imageData = canvas.toDataURL("image/jpeg", 0.85);

        // Send the image to Flask and Gemini
        let geminiAnalysis = "Gemini analysis unavailable.";

        try {

            const response = await fetch("http://127.0.0.1:5000/analyze-image", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    image: imageData
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Gemini analysis failed.");
            }

            geminiAnalysis = data.analysis;

        } catch (error) {
            console.error("Gemini connection failed:", error);
        }


        // Ask Teachable Machine to analyze the captured photo
        const predictions = await model.predict(canvas);

        // Find the prediction with the highest confidence
        const bestPrediction = predictions.reduce(function(best, current) {
            return current.probability > best.probability ? current : best;
        });

        const predictedClass = bestPrediction.className.toLowerCase();

        // Match AI prediction to recycling categories
        let item = "";

        if (predictedClass.includes("plastic")) {
            item = "plastic";

        } else if (predictedClass.includes("paper") || predictedClass.includes("cardboard")) {
            item = "paper";

        } else if (predictedClass.includes("metal")) {
            item = "metal";

        } else if (predictedClass.includes("glass")) {
            item = "glass";
        }

        resultsCard.style.display = "block";

        if (item !== "" && bestPrediction.probability >= 0.60) {

            resultItem.textContent = "Teachable Machine: " + item;

            resultStatus.textContent = "AI Confidence: " +
                (bestPrediction.probability * 100).toFixed(1) + "%";

            resultMessage.textContent =
                "Teachable Machine: " + Info[item].message +
                " | Gemini: " + geminiAnalysis;

            heading1.textContent = "Analysis Complete!";
            paragraphs[0].textContent = "Both AI systems have examined your photo.";
            paragraphs[1].textContent = "Compare their results below.";

        } else {

            resultItem.textContent = "Teachable Machine: Uncertain";

            resultStatus.textContent =
                "AI could not confidently identify this material.";

            resultMessage.textContent =
                "Gemini analysis: " + geminiAnalysis;

            heading1.textContent = "Unable to Identify Item";
            paragraphs[0].textContent = "Try scanning again.";
            paragraphs[1].textContent =
                "Teachable Machine could not confidently identify this material.";
        }

    } catch (error) {

        heading1.textContent = "Analysis Error";
        paragraphs[0].textContent =
            "Something went wrong while analyzing your photo.";

        paragraphs[1].textContent = "Please try again.";

        console.error(error);
    }

});


// Test connection to Flask backend
async function testBackend() {
    try {
        const response = await fetch("http://127.0.0.1:5000/test-website");
        const message = await response.text();

        heading1.textContent = message;

    } catch (error) {
        console.error("Backend connection failed:", error);
    }
}

testBackend();
