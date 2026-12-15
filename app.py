
from flask import Flask, request, jsonify
import json 
from flask_cors import CORS
from dotenv import load_dotenv
import os
import base64
from google import genai
from google.genai import types

# Load environment variables from .env
load_dotenv()

# Connect to Gemini using the API key
client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

# Create Flask application
app = Flask(__name__)
CORS(app)

# Homepage route
@app.route("/")
def home():
    return "RecycleRight AI Backend is Running!"

# Test Gemini API connection
@app.route("/test-gemini")
def test_gemini():
    response = client.models.generate_content(
        model="gemini-3.8-flash",
        contents="Explain recycling in one sentence."
    )

    return response.text

# Test website connection
@app.route("/test-website")
def test_website():
    return "Website successfully connected to Flask!"

# Analyze uploaded recycling image
@app.route("/analyze-image", methods=["POST"])
def analyze_image():

    try:
        # Receive image data from JavaScript
        data = request.get_json()

        if not data or "image" not in data:
            return jsonify({"error": "No image received."}), 400

        image_data = data["image"]

        # Check that the image is a JPEG data URL
        if not image_data.startswith("data:image/jpeg;base64,"):
            return jsonify({"error": "Invalid image format."}), 400

        # Extract and decode the Base64 image
        encoded_image = image_data.split(",", 1)[1]
        image_bytes = base64.b64decode(encoded_image, validate=True)

        # Prepare image for Gemini
        image_part = types.Part.from_bytes(
            data=image_bytes,
            mime_type="image/jpeg"
        )

        # Ask Gemini to analyze the image
        response = client.models.generate_content(
            model="gemini-3.8-flash",
            contents=[
                "Identify the visible object and its likely material. "
                "Explain whether that material is generally recyclable. "
                "Mention any uncertainty. Do not assume local recycling rules."
                "Return only valid JSON without Markdown code fences or additional commentary the JSON should have three keys for the different information you need to return: object, materials, and guidance"
                "The different catagories are object (Name of the identified object.), materials (Materials that make up the object.), and guidance (General recycling guidance, including uncertainty.)"
                ,
                image_part
            ]
        )

        information = json.loads(response.text)

        # Return Gemini's response to JavaScript
        return jsonify({
            "analysis": response.text
        })

    except Exception:
        return jsonify({
            "error": "Gemini image analysis failed. Please try again."
        }), 500

# Run Flask server
if __name__ == "__main__":
    app.run(debug=True)
