import * as cp from 'child_process';
import * as path from 'path';

export class TranslationEngine {
    private pythonProcess: cp.ChildProcess | null = null;
    private isRunning: boolean = false;

    async start(
        sourceLang: string,
        targetLang: string,
        onTranslation: (original: string, translated: string) => void
    ) {
        this.isRunning = true;

        // Start Python audio processing script
        const pythonScript = path.join(__dirname, '..', 'python', 'audio_processor.py');

        this.pythonProcess = cp.spawn('python', [pythonScript, sourceLang, targetLang]);

        this.pythonProcess.stdout?.on('data', (data: Buffer) => {
            const message = data.toString().trim();
            if (message.startsWith('TRANSLATION:')) {
                const parts = message.split('|');
                if (parts.length === 3) {
                    onTranslation(parts[1], parts[2]);
                }
            }
        });

        this.pythonProcess.stderr?.on('data', (data: Buffer) => {
            console.error(`Python Error: ${data}`);
        });
    }

    stop() {
        this.isRunning = false;
        if (this.pythonProcess) {
            this.pythonProcess.kill();
        }
    }
}