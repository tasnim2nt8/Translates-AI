"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.TranslationEngine = void 0;
const cp = __importStar(require("child_process"));
const path = __importStar(require("path"));
class TranslationEngine {
    constructor() {
        this.pythonProcess = null;
        this.isRunning = false;
    }
    async start(sourceLang, targetLang, onTranslation) {
        this.isRunning = true;
        // Start Python audio processing script
        const pythonScript = path.join(__dirname, '..', 'python', 'audio_processor.py');
        this.pythonProcess = cp.spawn('python', [pythonScript, sourceLang, targetLang]);
        this.pythonProcess.stdout?.on('data', (data) => {
            const message = data.toString().trim();
            if (message.startsWith('TRANSLATION:')) {
                const parts = message.split('|');
                if (parts.length === 3) {
                    onTranslation(parts[1], parts[2]);
                }
            }
        });
        this.pythonProcess.stderr?.on('data', (data) => {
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
exports.TranslationEngine = TranslationEngine;
//# sourceMappingURL=translationEngine.js.map