document.addEventListener('DOMContentLoaded', () => {
    
    // ============================================
    // 1. VISUAL ANIMATIONS
    // ============================================

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // Golden Typing Animation
    const typingElements = document.querySelectorAll('.gold-type');
    const typeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startTyping(entry.target);
                typeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    typingElements.forEach(el => {
        el.dataset.text = el.innerText;
        el.innerText = "";
        typeObserver.observe(el);
    });

    function startTyping(element) {
        const text = element.dataset.text;
        let i = 0;
        element.style.width = 'auto';
        
        function typeChar() {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(typeChar, 60); 
            } else {
                element.classList.add('typing-done');
            }
        }
        typeChar();
    }

    // ============================================
    // 2. BUTTON INTERACTIVITY
    // ============================================

    const viewResumeBtn = document.getElementById('viewResumeBtn');
    if(viewResumeBtn) {
        viewResumeBtn.addEventListener('click', () => {
            window.open('image_5cf2bf.jpg', '_blank');
        });
    }

    const revealBtn = document.getElementById('revealContactBtn');
    const hiddenInfo = document.getElementById('hiddenInfo');
    const btnText = revealBtn ? revealBtn.querySelector('.btn-text') : null;

    if (revealBtn && hiddenInfo) {
        revealBtn.addEventListener('click', () => {
            hiddenInfo.classList.toggle('show');
            if(hiddenInfo.classList.contains('show')) {
                btnText.innerText = "HIDE CONTACT INFO";
            } else {
                btnText.innerText = "REVEAL CONTACT INFO";
            }
        });
    }

    // ============================================
    // 3. ADVANCED AI CHAT ENGINE (HYBRID)
    // ============================================

    const chatToggle = document.getElementById('chatToggleBtn');
    const chatPanel = document.getElementById('chatPanel');
    const chatClose = document.querySelector('.chat-close');
    const chatInput = document.getElementById('chatInput');
    const chatSend = document.getElementById('chatSendBtn');
    const chatMessages = document.getElementById('chatMessages');

    if (chatToggle) chatToggle.addEventListener('click', () => chatPanel.classList.toggle('open'));
    if (chatClose) chatClose.addEventListener('click', () => chatPanel.classList.remove('open'));

    // API Key (If this works, great. If not, it falls back to local brain)
    const API_KEY = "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"; 
    
    const SYSTEM_PROMPT = `You are Kedhar U B's AI assistant. 
    Resume: Web Developer, CS Student at GCE Tirunelveli. 
    Skills: HTML, CSS, JS, Java, Python, Figma, SQL. 
    Projects: MUSIX (Music App), STOCK-TICKER (Finance). 
    Contact: ubkedhar@gmail.com.`;

    // 1. GENERATIVE TYPING EFFECT
    function streamText(element, text) {
        let index = 0;
        element.textContent = ""; 
        const interval = setInterval(() => {
            if (index < text.length) {
                element.textContent += text.charAt(index);
                index++;
                chatMessages.scrollTop = chatMessages.scrollHeight; 
            } else {
                clearInterval(interval);
            }
        }, 15); // Fast typing speed
    }

    // 2. LOCAL BRAIN (Fixed Logic)
    function getLocalAIResponse(msg) {
        const lower = msg.toLowerCase();
        
        // Explicitly check for "link" or "url" regarding projects
        if (lower.includes('link') && (lower.includes('project') || lower.includes('github'))) {
            return "You can find the direct links to his projects, MUSIX and STOCK-TICKER, in the 'Projects' section above. Clicking the cards will take you straight to the live demos!";
        }

        // Casual conversation
        if (lower.includes('how are you')) {
            return "I'm functioning perfectly within this browser environment! ready to answer questions about Kedhar.";
        }

        // Greeting (Fixed regex to avoid matching "his")
        if (/\b(hello|hi|hey|greetings)\b/.test(lower)) { 
            return "Hello! I am Kedhar's AI assistant. I can tell you about his projects, skills, or education. What would you like to know?";
        }
        
        // Education
        if (lower.match(/(study|studying|education|college|university|school|degree|b\.?e)/)) 
            return "Kedhar is currently pursuing a Bachelor of Engineering in Computer Science at Government College of Engineering, Tirunelveli (2022–Present).";

        // Skills
        if (lower.match(/(skill|stack|tech|know|language|program|tool)/)) 
            return "He has a strong technical arsenal including HTML, CSS, JavaScript, and Java (Core). He is also proficient in Python, SQL databases, and design tools like Figma.";

        // Projects (General)
        if (lower.match(/(project|work|built|create|develop)/)) 
            return "Kedhar has built 'MUSIX' (a music streaming interface) and 'STOCK-TICKER' (a real-time market tracker). Scroll up to the Projects section to see them!";

        // Contact
        if (lower.match(/(contact|email|phone|reach|address|location)/)) 
            return "You can reach Kedhar via email at ubkedhar@gmail.com. He is based in Tirunelveli, India.";

        // Resume
        if (lower.match(/(resume|cv|pdf)/)) 
            return "You can view his detailed professional resume by clicking the 'View Resume' button in the section above.";

        return "That's an interesting question! I am trained specifically on Kedhar's professional background. Try asking about his Education, Technical Skills, or latest Projects.";
    }

    // 3. FETCH GROQ (Real AI)
    async function getGroqResponse(userMsg) {
        try {
            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messages: [
                        { role: "system", content: SYSTEM_PROMPT },
                        { role: "user", content: userMsg }
                    ],
                    model: "llama-3.3-70b-versatile",
                    temperature: 0.5,
                    max_tokens: 150
                })
            });

            if (!response.ok) {
                // If API fails, silently switch to Local Brain
                return getLocalAIResponse(userMsg); 
            }

            const data = await response.json();
            return data.choices[0].message.content;

        } catch (error) {
            return getLocalAIResponse(userMsg); 
        }
    }

    // 4. MAIN HANDLER
    async function handleChat() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Add User Message
        const userDiv = document.createElement('div');
        userDiv.className = 'message user';
        userDiv.textContent = text;
        chatMessages.appendChild(userDiv);
        chatInput.value = '';
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Add Thinking Bubble
        const botDiv = document.createElement('div');
        botDiv.className = 'message bot';
        botDiv.textContent = "Thinking...";
        chatMessages.appendChild(botDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Get Response
        const reply = await getGroqResponse(text);
        
        // Stream the text
        streamText(botDiv, reply);
    }

    if (chatSend) chatSend.addEventListener('click', handleChat);
    if (chatInput) chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleChat();
    });

});