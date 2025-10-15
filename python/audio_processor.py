import sys
import speech_recognition as sr
from deep_translator import GoogleTranslator
from google_speech_api import recognize_with_api
import threading
import queue
import time

class AudioProcessor:
    def __init__(self, source_lang, target_lang):
        self.source_lang = source_lang
        self.target_lang = target_lang
        self.recognizer = sr.Recognizer()
        self.microphone = sr.Microphone()
        self.translator = GoogleTranslator(source=source_lang, target=target_lang)
        self.audio_queue = queue.Queue()
        self.is_listening = False
        
    def calibrate_noise(self):
        with self.microphone as source:
            print("Calibrating for ambient noise...")
            self.recognizer.adjust_for_ambient_noise(source)
            print("Calibration complete")
    
    def audio_callback(self, recognizer, audio):
        try:
            text = recognizer.recognize_google(audio, language=self.source_lang)
            if text and len(text.strip()) > 3:  # Minimum text length
                translation = self.translate_text(text)
                print(f"TRANSLATION:|{text}|{translation}")
                sys.stdout.flush()
        except sr.UnknownValueError:
            pass
        except sr.RequestError as e:
            print(f"Error with speech recognition: {e}")
    
    def translate_text(self, text):
        try:
            return self.translator.translate(text)
        except Exception as e:
            return f"Translation error: {str(e)}"
    
    def start_listening(self):
        self.calibrate_noise()
        self.is_listening = True
        
        stop_listening = self.recognizer.listen_in_background(
            self.microphone, 
            self.audio_callback,
            phrase_time_limit=10
        )
        
        print("Started listening...")
        
        try:
            while self.is_listening:
                time.sleep(0.1)
        except KeyboardInterrupt:
            pass
        finally:
            stop_listening(wait_for_stop=False)
    
    def stop_listening(self):
        self.is_listening = False

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python audio_processor.py <source_lang> <target_lang>")
        sys.exit(1)
    
    source_lang = sys.argv[1]
    target_lang = sys.argv[2]
    
    processor = AudioProcessor(source_lang, target_lang)
    processor.start_listening()