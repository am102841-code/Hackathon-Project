
from flask import Flask
from flask_cors import CORS 
from dotenv import load_dotenv
import os
from google import genai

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

# Run Flask server
if __name__ == "__main__":
    app.run(debug=True)
