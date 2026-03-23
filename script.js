document.addEventListener('DOMContentLoaded', () => {

    // Elements
    const searchInput = document.getElementById('medicine-input');
    const searchBtn = document.getElementById('search-btn');
    const resultsSection = document.getElementById('results-section');
    const featuresSection = document.getElementById('features-section');
    const resultsGrid = document.getElementById('results-grid');
    const searchQueryDisplay = document.getElementById('search-query-display');
    const resultsCount = document.getElementById('results-count');
    const loader = document.getElementById('search-loader');
    const chartContainer = document.getElementById('chart-container');
    
    // Toast Container Setup
    const toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);

    window.showToast = function(title, message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = 'toast';
        if (type === 'info') toast.style.borderLeftColor = 'var(--secondary)';
        
        const icon = type === 'info' ? '<i class="fa-solid fa-bell toast-icon" style="color:var(--secondary)"></i>' : '<i class="fa-solid fa-circle-check toast-icon"></i>';
        
        toast.innerHTML = `
            ${icon}
            <div class="toast-content">
                <h4>${title}</h4>
                <p>${message}</p>
            </div>
            <i class="fa-solid fa-xmark toast-close"></i>
        `;
        
        toastContainer.appendChild(toast);
        
        // animate in
        setTimeout(() => toast.classList.add('show'), 100);
        
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 500);
        });

        // auto remove
        setTimeout(() => {
            if (toast.parentElement) {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 500);
            }
        }, 7000);
    };

    window.setupRestockAlert = function(pharmacyName, medName) {
        window.showToast('Restock Alert Set', `You will be notified when ${medName} is available at ${pharmacyName}.`, 'success');
        
        // Simulate finding the medicine a few seconds later
        setTimeout(() => {
            window.showToast('🔔 Medicine Available!', `Good news! ${medName} has been restocked at ${pharmacyName}. Reserve it immediately.`, 'info');
        }, Math.floor(Math.random() * 6000) + 8000); // 8 to 14 seconds later
    };
    
    // Chatbot Elements
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotWindow = document.getElementById('chatbot-window');
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const chatMessages = document.getElementById('chat-messages');

    // Mock Database for Pharmacies is loaded globally from data.js

    // Handle Search functionality
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    function performSearch() {
        const query = searchInput.value.trim();
        if (!query) {
            searchInput.focus();
            return;
        }

        // UI Updates for searching state
        featuresSection.classList.add('hidden');
        resultsSection.classList.remove('hidden');
        resultsGrid.innerHTML = '';
        searchQueryDisplay.innerText = `"${query}"`;
        resultsCount.innerText = "Searching pharmacies...";
        loader.classList.remove('hidden');

        // Simulate network delay and fetch
        setTimeout(() => {
            loader.classList.add('hidden');
            
            // If the query is a common/popular medicine, show 20 to 30 pharmacies
            let numResults;
            const q = query.toLowerCase();
            if (q.includes('paracetamol') || q.includes('dolo') || q.includes('amoxicillin') || q.includes('cetirizine') || q.includes('omni') || q.includes('vitamin')) {
                const max = Math.min(30, mockPharmacies.length);
                const min = Math.min(20, mockPharmacies.length);
                numResults = Math.floor(Math.random() * (max - min + 1)) + min;
            } else {
                numResults = Math.floor(Math.random() * 4) + 2; 
            }

            const shuffled = [...mockPharmacies].sort(() => 0.5 - Math.random());
            const results = shuffled.slice(0, numResults);

            resultsCount.innerText = `Found ${results.length} pharmacies. Checking stock...`;

            results.forEach((pharmacy, index) => {
                const card = document.createElement('div');
                card.className = 'pharmacy-card fade-up';
                card.style.animationDelay = `${index * 0.1}s`;
                
                // 30% chance a pharmacy is out of stock in standard search
                const isOutOfStock = Math.random() < 0.3;
                let stockHTML = '';
                
                if (isOutOfStock) {
                    stockHTML = `
                        <span class="in-stock" style="color: #ef4444; background: rgba(239, 68, 68, 0.1);"><i class="fa-solid fa-circle-xmark"></i> Out of Stock</span>
                        <button class="btn-directions btn-notify" style="background: var(--secondary); color: white; border:none; padding: 0.5rem 1rem;" onclick="setupRestockAlert('${pharmacy.name}', '${query}')"><i class="fa-solid fa-bell"></i> Notify Me</button>
                    `;
                } else {
                    stockHTML = `
                        <span class="in-stock"><i class="fa-solid fa-circle-check"></i> In Stock Now</span>
                        <button class="btn-directions btn-map"><i class="fa-solid fa-map"></i> Directions</button>
                    `;
                }

                card.innerHTML = `
                    <div class="card-header">
                        <h3>${pharmacy.name}</h3>
                        <span class="distance-badge">${pharmacy.distance}</span>
                    </div>
                    <div class="pharmacy-location">
                        <i class="fa-solid fa-location-dot"></i>
                        <span>${pharmacy.location}</span>
                    </div>
                    <div class="stock-status">
                        ${stockHTML}
                    </div>
                `;
                
                if (!isOutOfStock) {
                    card.querySelector('.btn-map').addEventListener('click', (e) => {
                        const btn = e.currentTarget;
                        const originalText = btn.innerHTML;
                        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Opening Map...';
                        setTimeout(() => {
                            window.open(`https://maps.google.com/?q=${pharmacy.lat},${pharmacy.lng}`, '_blank');
                            btn.innerHTML = originalText;
                        }, 800);
                    });
                }

                resultsGrid.appendChild(card);
            });

            // Build Live Stock Matrix Chart for Judges
            const ctx = document.getElementById('stockChart');
            if (chartContainer && ctx && typeof Chart !== 'undefined') {
                chartContainer.classList.remove('hidden');
                if (window.stockChartInstance) window.stockChartInstance.destroy();
                
                // Show up to 8 pharmacies for clean viewing on the chart
                const chartResults = results.slice(0, 8);
                const labels = chartResults.map(p => p.name.split(' ').slice(0, 2).join(' '));
                const dataPoints = chartResults.map((p, i) => {
                    // Out of stock logic visualization
                    if (resultsGrid.children[i].innerHTML.includes('Out of Stock')) return 0;
                    return Math.floor(Math.random() * 50) + 10;
                });
                
                window.stockChartInstance = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: labels,
                        datasets: [{
                            label: 'Current Units Available',
                            data: dataPoints,
                            backgroundColor: 'rgba(15, 118, 110, 0.7)',
                            borderColor: 'rgba(15, 118, 110, 1)',
                            borderWidth: 1,
                            borderRadius: 6
                        }]
                    },
                    options: {
                        responsive: true,
                        plugins: { legend: { display: false } },
                        scales: { y: { beginAtZero: true } }
                    }
                });
            }

            // Scroll to results
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

        }, 1200);
    }

    // Handle Chatbot UI Toggle
    chatbotToggle.addEventListener('click', () => {
        chatbotWindow.classList.toggle('hidden');
        const iconOpen = document.querySelector('.icon-open');
        const iconClose = document.querySelector('.icon-close');

        if (chatbotWindow.classList.contains('hidden')) {
            iconOpen.classList.remove('hidden');
            iconClose.classList.add('hidden');
        } else {
            iconOpen.classList.add('hidden');
            iconClose.classList.remove('hidden');
            chatInput.focus();
        }
    });

    // Chatbot Logic
    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    // OCR Logic
    const scanBtn = document.getElementById('scan-btn');
    const ocrUpload = document.getElementById('ocr-upload');
    
    if (scanBtn && ocrUpload) {
        scanBtn.addEventListener('click', () => {
            ocrUpload.click();
        });

        ocrUpload.addEventListener('change', (e) => {
            if (e.target.files && e.target.files.length > 0) {
                // reset search UI
                featuresSection.classList.add('hidden');
                resultsSection.classList.remove('hidden');
                resultsGrid.innerHTML = '';
                searchQueryDisplay.innerText = "Prescription Image OCR";
                resultsCount.innerText = "Scanning and extracting details via AI...";
                loader.classList.remove('hidden');
                chartContainer.classList.add('hidden'); // Hide chart for OCR

                // Simulate OCR delay
                setTimeout(() => {
                    loader.classList.add('hidden');
                    resultsCount.innerHTML = `
                        <div style="background: white; padding: 1.5rem; border-radius: 0.5rem; border: 1px solid #e2e8f0; margin-bottom: 1.5rem; text-align: left; box-shadow: var(--shadow-sm);">
                            <h3 style="color: var(--success); margin-bottom: 1rem; font-size: 1.1rem;"><i class="fa-solid fa-check-circle"></i> Extracted Custom Prescription</h3>
                            <ul style="list-style: none; padding: 0;">
                                <li style="margin-bottom: 0.75rem; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.75rem;">
                                    <b>1. Paracetamol 500mg</b><br>
                                    <span style="color: var(--text-muted); font-size: 0.9rem;">Dosage: 1 tablet every 6 hours (if fever). Course: 3 Days.</span>
                                </li>
                                <li style="margin-bottom: 0.75rem; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.75rem;">
                                    <b>2. Amoxicillin 250mg</b><br>
                                    <span style="color: var(--text-muted); font-size: 0.9rem;">Dosage: 1 capsule twice a day. Course: 5 Days.</span>
                                </li>
                                <li style="padding-bottom: 0.5rem;">
                                    <b>3. Vitamin C (Chewable)</b><br>
                                    <span style="color: var(--text-muted); font-size: 0.9rem;">Dosage: 1 tablet daily. Course: 10 Days.</span>
                                </li>
                            </ul>
                        </div>
                        <p style="text-align: left; font-weight: 500; margin-bottom: 1rem;">Found pharmacies with stock for ALL extracted medicines:</p>
                    `;
                    
                    if (typeof mockPharmacies !== 'undefined') {
                        // Popular medicines inside OCR -> Show 20 to 30 pharmacies
                        const min = Math.min(22, mockPharmacies.length);
                        const max = Math.min(30, mockPharmacies.length);
                        const numResults = Math.floor(Math.random() * (max - min + 1)) + min;
                        
                        const shuffled = [...mockPharmacies].sort(() => 0.5 - Math.random());
                        const results = shuffled.slice(0, numResults);
                        
                        results.forEach((pharmacy, index) => {
                            const card = document.createElement('div');
                            card.className = 'pharmacy-card fade-up';
                            card.style.animationDelay = `${(index % 10) * 0.1}s`;
                            
                            card.innerHTML = `
                                <div class="card-header">
                                    <h3>${pharmacy.name}</h3>
                                    <span class="distance-badge">${pharmacy.distance}</span>
                                </div>
                                <div class="pharmacy-location">
                                    <i class="fa-solid fa-location-dot"></i>
                                    <span>${pharmacy.location}</span>
                                </div>
                                <div class="stock-status">
                                    <span class="in-stock" style="font-size: 0.9rem;"><i class="fa-solid fa-circle-check"></i> All 3 Meds In Stock</span>
                                    <button class="btn-directions"><i class="fa-solid fa-map"></i> Directions</button>
                                </div>
                            `;
                            
                            card.querySelector('.btn-directions').addEventListener('click', () => {
                                const btn = card.querySelector('.btn-directions');
                                const originalText = btn.innerHTML;
                                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Opening Map...';
                                setTimeout(() => {
                                    window.open(`https://maps.google.com/?q=${pharmacy.lat},${pharmacy.lng}`, '_blank');
                                    btn.innerHTML = originalText;
                                }, 800);
                            });

                            resultsGrid.appendChild(card);
                        });
                    }
                    
                    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

                }, 2500); 
            }
        });
    }

    // Chatbot context state
    let chatHistory = [];
    let currentContext = null;

    function sendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;

        // Add user message to UI and History
        appendMessage('user', message);
        chatHistory.push({ role: 'user', content: message.toLowerCase() });
        chatInput.value = '';

        // Bot thinking delay
        setTimeout(() => {
            const botResponse = generateBotResponse(message.toLowerCase());
            appendMessage('bot', botResponse);
            chatHistory.push({ role: 'bot', content: botResponse });
        }, 1000);
    }

    function appendMessage(sender, text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        msgDiv.innerHTML = `<div class="message-content">${text}</div>`;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight; // Scroll to bottom
    }

    // Premium logic for answering questions with Context and History
    const medicineDB = {
        "paracetamol": "Paracetamol is a common painkiller used to treat aches and pain. It can also be used to reduce a high temperature (fever).",
        "dolo": "Dolo 650 is widely used to relieve pain and reduce fever. It contains Paracetamol as its active ingredient.",
        "amoxicillin": "Amoxicillin is a penicillin antibiotic used to treat various bacterial infections, such as chest infections and dental abscesses.",
        "cetirizine": "Cetirizine is an antihistamine used to relieve allergy symptoms such as watery eyes, runny nose, itching eyes/nose, and sneezing.",
        "vitamin c": "Vitamin C (ascorbic acid) is a nutrient your body needs to form blood vessels, cartilage, muscle and collagen in bones.",
        "azithromycin": "Azithromycin is an antibiotic used to treat a wide variety of bacterial infections, particularly respiratory infections and skin infections.",
        "ibuprofen": "Ibuprofen is a non-steroidal anti-inflammatory drug (NSAID) used to reduce fever and treat pain or inflammation caused by many conditions.",
        "metformin": "Metformin is the first-line medication for the treatment of type 2 diabetes. It helps control high blood sugar.",
        "omeprazole": "Omeprazole is used to treat conditions caused by too much stomach acid, such as heartburn, GERD, and gastric ulcers.",
        "pantoprazole": "Pantoprazole is a proton pump inhibitor that decreases the amount of acid produced in the stomach, used for GERD and ulcers.",
        "losartan": "Losartan is an angiotensin II receptor blocker (ARB) used to treat high blood pressure (hypertension) and to protect the kidneys from damage due to diabetes.",
        "amlodipine": "Amlodipine is a calcium channel blocker used to treat high blood pressure and coronary artery disease.",
        "atorvastatin": "Atorvastatin is a statin medication used to prevent cardiovascular disease in those at high risk and to treat abnormal lipid levels (high cholesterol).",
        "aspirin": "Aspirin is a nonsteroidal anti-inflammatory drug used to reduce pain, fever, or inflammation, and as an antiplatelet to prevent blood clots.",
        "clopidogrel": "Clopidogrel is an antiplatelet medication used to reduce the risk of heart disease and stroke in those at high risk.",
        "remdesivir": "Remdesivir is an antiviral medication used specifically to treat severe viral respiratory syndromes in hospitalized patients.",
        "dexamethasone": "Dexamethasone is a type of corticosteroid medication. It is used in the treatment of many conditions, including rheumatic problems, skin diseases, severe allergies, and asthma."
    };

    function generateBotResponse(input) {
        
        // 1. Context Checking (Does input refer to something we just talked about?)
        if (currentContext && (input.includes('what') || input.includes('how much') || input.includes('where') || input.includes('yes') || input.includes('cost') || input.includes('side effect'))) {
            if (currentContext === 'delivery') {
                if (input.includes('when') || input.includes('time')) return "Delivery usually takes 30-45 minutes once rolled out.";
                currentContext = null;
            } else {
                if (input.includes('cost') || input.includes('price') || input.includes('how much')) return `The cost of ${currentContext.toUpperCase()} varies securely between ₹30 to ₹500 depending on generic alternatives.`;
                if (input.includes('side effect') || input.includes('safe')) return `Like most medications, ${currentContext.toUpperCase()} may have side effects such as nausea or dizziness. Please ask a doctor.`;
                currentContext = null; // Clear context 
                return `You can search for the medicine using the main search bar to see live pharmacy availability.`;
            }
        }

        // 2. Setting New Contexts & Immediate Answers
        if (input.includes('hello') || input.includes('hi')) return "Hello! How can I assist you with your medicine or healthcare search today?";
        
        if (input.includes('prescription')) return "Many strong medicines, like antibiotics, require a valid prescription. When you visit the pharmacy, please make sure you carry it with you.";
        
        if (input.includes('delivery')) {
            currentContext = 'delivery';
            return "Currently, goPHARMA connects you to nearby pharmacies for immediate pickup. Delivery options will be introduced in our next update!";
        }

        // Advanced Medical Dictionary Extraction
        for (const [med, definition] of Object.entries(medicineDB)) {
            if (input.includes(med)) {
                currentContext = med;
                return `<strong>${med.charAt(0).toUpperCase() + med.slice(1)}</strong>: ${definition} <br><br>Want to view the Live Stock Matrix for ${med}? Just use the main search bar at the top!`;
            }
        }

        // Intelligent Fallback Regex for unknown "uses" queries
        const purposeMatch = input.match(/(?:purpose of|what is|use of|used for)\s+([a-zA-Z]+)/i);
        if (purposeMatch && purposeMatch[1]) {
            const mentionedMed = purposeMatch[1].toLowerCase();
            if(!['the', 'a', 'this', 'that', 'it', 'medicine'].includes(mentionedMed)) {
                return `I am calculating medical parameters for <strong>"${mentionedMed}"</strong>. Generally, "${mentionedMed}" is a specialized medical compound. It is vital to consult a registered pharmacist or doctor for exact usage guidelines. Search for "${mentionedMed}" in the search bar to locate which pharmacy stocks it locally.`;
            }
        }

        if (input.includes('thank')) return "You're welcome! Stay healthy and safe.";
        if (input.includes('open') || input.includes('time') || input.includes('hours')) return "Most of the pharmacies listed (like City Care on MG Road) operate 24/7 or from 8 AM to 10 PM. You can click on 'Directions' to view their specific Google Maps profile.";
        if (input.includes('who are you') || input.includes('your name')) return "I am the goPHARMA AI Assistant! I exist to help you navigate pharmacies and answer complex medical queries.";

        // 3. Fallback based on past history
        if (chatHistory.length > 2) {
            const lastUserMessage = chatHistory[chatHistory.length - 3].content; 
            if (lastUserMessage && (lastUserMessage.includes('fever') || lastUserMessage.includes('headache'))) {
                return "I see we were talking about fever/headaches earlier. Did you find the Paracetamol stock you needed?";
            }
        }

        // 4. Default response
        const defaultResponses = [
            "I can help you find medicines. Try typing the name of the medicine in the search bar above.",
            "That's a good question. You can use our platform to find live stock of prescribed drugs.",
            "I am highly trained in medical data. Ask me what a medicine is used for, e.g., 'What is Azithromycin used for?'",
            "Could you clarify your health query? Note that I am an AI assistant and not a medical doctor."
        ];
        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    };
    

});
