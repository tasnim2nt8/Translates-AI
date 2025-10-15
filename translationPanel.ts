import * as vscode from 'vscode';
import * as path from 'path';

export class TranslationPanel {
    public static currentPanel: TranslationPanel | undefined;
    private readonly _panel: vscode.WebviewPanel;
    private readonly _extensionUri: vscode.Uri;
    private _disposables: vscode.Disposable[] = [];

    private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
        this._panel = panel;
        this._extensionUri = extensionUri;

        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

        this._panel.webview.html = this._getHtmlForWebview();
    }

    public static createOrShow(extensionUri: vscode.Uri) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;

        if (TranslationPanel.currentPanel) {
            TranslationPanel.currentPanel._panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'meetingTranslator',
            'Meeting Translator',
            column || vscode.ViewColumn.One,
            { enableScripts: true }
        );

        TranslationPanel.currentPanel = new TranslationPanel(panel, extensionUri);
    }

    public updateTranslation(original: string, translated: string) {
        this._panel.webview.postMessage({
            type: 'translation',
            original: original,
            translated: translated
        });
    }

    private _getHtmlForWebview() {
        return `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <title>Meeting Translator</title>
            </head>
            <body>
                <h2>Meeting Translator</h2>
                <div id="translations"></div>
                <script>
                    const vscode = acquireVsCodeApi();
                    window.addEventListener('message', event => {
                        const message = event.data;
                        if (message.type === 'translation') {
                            const div = document.getElementById('translations');
                            const p = document.createElement('p');
                            p.textContent = message.original + ' → ' + message.translated;
                            div.appendChild(p);
                        }
                    });
                </script>
            </body>
            </html>
        `;
    }

    public dispose() {
        TranslationPanel.currentPanel = undefined;
        this._panel.dispose();
        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }
}