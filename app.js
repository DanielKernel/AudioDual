// 全双工语音对话系统
class VoiceChatSystem {
    constructor() {
        this.isListening = false;
        this.isProcessing = false;
        this.isSpeaking = false;
        this.recognition = null;
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.animationFrameId = null;
        
        this.apiKey = localStorage.getItem('openai_api_key') || '';
        this.model = localStorage.getItem('openai_model') || 'gpt-4o-mini';
        
        this.conversationHistory = [];
        
        this.init();
    }

    init() {
        this.initUI();
        this.initSpeechRecognition();
        this.initAudioVisualizer();
        this.loadSettings();
    }

    initUI() {
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        const apiKeyInput = document.getElementById('apiKey');
        const saveApiKeyBtn = document.getElementById('saveApiKey');
        const modelSelect = document.getElementById('modelSelect');

        startBtn.addEventListener('click', () => this.startConversation());
        stopBtn.addEventListener('click', () => this.stopConversation());
        
        saveApiKeyBtn.addEventListener('click', () => {
            this.apiKey = apiKeyInput.value.trim();
            localStorage.setItem('openai_api_key', this.apiKey);
            alert('API Key 已保存！');
        });

        modelSelect.addEventListener('change', (e) => {
            this.model = e.target.value;
            localStorage.setItem('openai_model', this.model);
        });

        // 初始化 API Key 输入框
        if (this.apiKey) {
            apiKeyInput.value = this.apiKey;
        }
        
        if (this.model) {
            modelSelect.value = this.model;
        }
    }

    initSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            alert('您的浏览器不支持语音识别功能，请使用 Chrome 或 Edge 浏览器。');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.lang = 'zh-CN';
        this.recognition.continuous = true;
        this.recognition.interimResults = true;

        this.recognition.onstart = () => {
            console.log('语音识别已开始');
            this.updateStatus('listening', '正在聆听...');
        };

        this.recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            if (finalTranscript) {
                this.handleUserSpeech(finalTranscript);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('语音识别错误:', event.error);
            if (event.error === 'no-speech') {
                // 静音超时，继续聆听
                return;
            }
            this.updateStatus('error', `识别错误: ${event.error}`);
        };

        this.recognition.onend = () => {
            console.log('语音识别已结束');
            if (this.isListening && !this.isProcessing) {
                // 如果还在监听状态且未在处理中，重新启动识别
                this.recognition.start();
            }
        };
    }

    initAudioVisualizer() {
        const canvas = document.getElementById('audioCanvas');
        const ctx = canvas.getContext('2d');
        
        // 设置画布尺寸
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }

    async startConversation() {
        if (!this.apiKey) {
            alert('请先输入并保存 OpenAI API Key！');
            return;
        }

        try {
            this.isListening = true;
            
            // 启动音频可视化
            await this.startAudioVisualization();
            
            // 启动语音识别
            if (this.recognition) {
                this.recognition.start();
            }

            // 更新UI
            document.getElementById('startBtn').disabled = true;
            document.getElementById('stopBtn').disabled = false;
            
        } catch (error) {
            console.error('启动对话失败:', error);
            alert('启动对话失败，请检查浏览器权限设置。');
            this.isListening = false;
        }
    }

    stopConversation() {
        this.isListening = false;
        this.isProcessing = false;

        // 停止语音识别
        if (this.recognition) {
            this.recognition.stop();
        }

        // 停止语音合成
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }

        // 停止音频可视化
        this.stopAudioVisualization();

        // 更新UI
        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
        
        this.updateStatus('idle', '已停止');
    }

    async startAudioVisualization() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.microphone = this.audioContext.createMediaStreamSource(stream);
            
            this.analyser.fftSize = 256;
            this.microphone.connect(this.analyser);
            
            this.visualize();
        } catch (error) {
            console.error('无法访问麦克风:', error);
        }
    }

    stopAudioVisualization() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
        
        if (this.microphone) {
            this.microphone.disconnect();
            this.microphone = null;
        }
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
    }

    visualize() {
        const canvas = document.getElementById('audioCanvas');
        const ctx = canvas.getContext('2d');
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
            if (!this.isListening || !this.analyser) return;

            this.animationFrameId = requestAnimationFrame(draw);
            this.analyser.getByteFrequencyData(dataArray);

            ctx.fillStyle = '#e0e0e0';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const barWidth = (canvas.width / bufferLength) * 2.5;
            let barHeight;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                barHeight = (dataArray[i] / 255) * canvas.height;

                const r = barHeight + 25 * (i / bufferLength);
                const g = 250 * (i / bufferLength);
                const b = 50;

                ctx.fillStyle = `rgb(${r},${g},${b})`;
                ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

                x += barWidth + 1;
            }
        };

        draw();
    }

    async handleUserSpeech(text) {
        if (!text.trim() || this.isProcessing) return;

        this.isProcessing = true;
        this.updateStatus('processing', '正在处理...');

        // 添加用户消息到界面
        this.addMessage('user', text);

        // 如果正在识别，暂时停止以等待处理完成
        if (this.recognition) {
            this.recognition.stop();
        }

        try {
            // 调用大模型获取回复
            const response = await this.callLLM(text);
            
            // 添加助手回复到界面
            this.addMessage('assistant', response);
            
            // 使用语音合成播放回复
            await this.speak(response);
            
        } catch (error) {
            console.error('处理错误:', error);
            this.addMessage('assistant', '抱歉，处理请求时出现错误。请重试。');
        } finally {
            this.isProcessing = false;
            
            // 如果还在监听状态，重新启动识别
            if (this.isListening && this.recognition) {
                setTimeout(() => {
                    if (this.isListening && !this.isSpeaking) {
                        this.recognition.start();
                    }
                }, 500);
            }
            
            this.updateStatus('listening', '正在聆听...');
        }
    }

    async callLLM(userMessage) {
        // 构建对话历史
        const messages = [
            {
                role: 'system',
                content: '你是一个友好、专业的AI助手。请用简洁、自然的中文回复用户的问题。'
            },
            ...this.conversationHistory,
            {
                role: 'user',
                content: userMessage
            }
        ];

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model: this.model,
                messages: messages,
                temperature: 0.7,
                max_tokens: 1000
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'API 调用失败');
        }

        const data = await response.json();
        const assistantMessage = data.choices[0].message.content;

        // 更新对话历史
        this.conversationHistory.push(
            { role: 'user', content: userMessage },
            { role: 'assistant', content: assistantMessage }
        );

        // 限制对话历史长度（保留最近10轮对话）
        if (this.conversationHistory.length > 20) {
            this.conversationHistory = this.conversationHistory.slice(-20);
        }

        return assistantMessage;
    }

    async speak(text) {
        return new Promise((resolve, reject) => {
            if (!('speechSynthesis' in window)) {
                reject(new Error('浏览器不支持语音合成'));
                return;
            }

            // 停止之前的语音合成
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'zh-CN';
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;

            // 尝试使用中文语音
            const voices = window.speechSynthesis.getVoices();
            const chineseVoice = voices.find(voice => 
                voice.lang.includes('zh') || voice.lang.includes('CN')
            );
            if (chineseVoice) {
                utterance.voice = chineseVoice;
            }

            utterance.onstart = () => {
                this.isSpeaking = true;
                this.updateStatus('speaking', '正在回答...');
            };

            utterance.onend = () => {
                this.isSpeaking = false;
                this.updateStatus('listening', '正在聆听...');
                
                // 如果还在监听状态，重新启动识别
                if (this.isListening && this.recognition) {
                    setTimeout(() => {
                        if (this.isListening && !this.isSpeaking) {
                            this.recognition.start();
                        }
                    }, 300);
                }
                
                resolve();
            };

            utterance.onerror = (event) => {
                this.isSpeaking = false;
                console.error('语音合成错误:', event);
                reject(event);
            };

            window.speechSynthesis.speak(utterance);

            // 加载语音列表（某些浏览器需要异步加载）
            if (voices.length === 0) {
                window.speechSynthesis.onvoiceschanged = () => {
                    const updatedVoices = window.speechSynthesis.getVoices();
                    const chineseVoice = updatedVoices.find(voice => 
                        voice.lang.includes('zh') || voice.lang.includes('CN')
                    );
                    if (chineseVoice) {
                        utterance.voice = chineseVoice;
                    }
                };
            }
        });
    }

    addMessage(role, content) {
        const historyDiv = document.getElementById('conversationHistory');
        
        // 移除欢迎消息
        const welcomeMsg = historyDiv.querySelector('.welcome-message');
        if (welcomeMsg) {
            welcomeMsg.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;

        const headerDiv = document.createElement('div');
        headerDiv.className = 'message-header';
        headerDiv.textContent = role === 'user' ? '👤 你' : '🤖 AI助手';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = content;

        messageDiv.appendChild(headerDiv);
        messageDiv.appendChild(contentDiv);
        historyDiv.appendChild(messageDiv);

        // 滚动到底部
        historyDiv.scrollTop = historyDiv.scrollHeight;
    }

    updateStatus(status, text) {
        const statusDot = document.getElementById('statusDot');
        const statusText = document.getElementById('statusText');

        statusDot.className = 'status-dot';
        if (status !== 'idle' && status !== 'error') {
            statusDot.classList.add(status);
        }

        statusText.textContent = text;
    }

    loadSettings() {
        const savedApiKey = localStorage.getItem('openai_api_key');
        const savedModel = localStorage.getItem('openai_model');

        if (savedApiKey) {
            this.apiKey = savedApiKey;
        }

        if (savedModel) {
            this.model = savedModel;
        }
    }
}

// 初始化系统
let voiceChatSystem;

document.addEventListener('DOMContentLoaded', () => {
    voiceChatSystem = new VoiceChatSystem();
});