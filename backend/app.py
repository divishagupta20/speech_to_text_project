from flask import Flask, request, jsonify
from flask_cors import CORS
import speech_recognition as sr
import os
import uuid

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = "temp_audio"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

recognizer = sr.Recognizer()

@app.route("/transcribe", methods=["POST"])
def transcribe():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    audio_file = request.files["file"]

    filename = f"{uuid.uuid4()}.wav"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    audio_file.save(filepath)

    try:
        with sr.AudioFile(filepath) as source:
            audio_data = recognizer.record(source)
            text = recognizer.recognize_google(audio_data)
            return jsonify({"transcript": text})

    except sr.UnknownValueError:
        return jsonify({"error": "Could not understand the audio. Please speak clearly."}), 400

    except sr.RequestError as e:
        return jsonify({"error": f"Google Speech API error: {e}"}), 500

    finally:
        if os.path.exists(filepath):
            os.remove(filepath)


@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Speech-to-Text backend is running!"})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
