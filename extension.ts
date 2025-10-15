// extension.ts
// extension.ts
import * as vscode from 'vscode';
import { TranslationEngine } from './translationEngine';
import { TranslationPanel } from './translationPanel';

// ...existing code...

// ...existing code...

export function activate(context: vscode.ExtensionContext) {
    const translationEngine = new TranslationEngine();

    // Register start command
    let startCommand = vscode.commands.registerCommand('meeting-translator.start', async () => {
        const sourceLang = await vscode.window.showQuickPick(
            ['en', 'es', 'fr', 'de', 'zh', 'ja', 'ko'],
            { placeHolder: 'Select source language' }
        );
        
        const targetLang = await vscode.window.showQuickPick(
            ['en', 'es', 'fr', 'de', 'zh', 'ja', 'ko'],
            { placeHolder: 'Select target language' }
        );

        if (sourceLang && targetLang) {
            TranslationPanel.createOrShow(context.extensionUri);

            await translationEngine.start(sourceLang, targetLang, (original, translated) => {
                if (TranslationPanel.currentPanel) {
                    TranslationPanel.currentPanel.updateTranslation(original, translated);
                }
            });
            
            vscode.window.showInformationMessage('Meeting translation started!');
        }
    });

    // Register stop command
    let stopCommand = vscode.commands.registerCommand('meeting-translator.stop', () => {
        translationEngine.stop();
        vscode.window.showInformationMessage('Meeting translation stopped!');
    });

    context.subscriptions.push(startCommand, stopCommand);
}