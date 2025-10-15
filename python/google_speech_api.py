from google.cloud import speech

def recognize_with_api(audio_data):
    client = speech.SpeechClient()
    audio = speech.RecognitionAudio(content=audio_data.get_wav_data())
    config = speech.RecognitionConfig(
        encoding=speech.RecognitionConfig.AudioEncoding.LINEAR16,
        sample_rate_hertz=16000,
        language_code="en-US",
    )
    response = client.recognize(config=config, audio=audio)
    for result in response.results:
        return result.alternatives[0].transcript
    return ""