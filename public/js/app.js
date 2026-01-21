
document.addEventListener('DOMContentLoaded', () => {
    // Navigation
    const navBtns = document.querySelectorAll('.nav-btn');
    const views = document.querySelectorAll('.view');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            navBtns.forEach(b => b.classList.remove('active'));
            views.forEach(v => v.classList.remove('active'));

            // Add active to clicked
            btn.classList.add('active');
            const viewId = `view-${btn.dataset.view}`;
            document.getElementById(viewId).classList.add('active');
            document.getElementById(viewId).classList.remove('hidden');

            // Load Episodes if view is episodes
            if (btn.dataset.view === 'episodes') {
                loadEpisodes();
            }

            // Load Analytics if view is analytics
            if (btn.dataset.view === 'analytics') {
                loadAnalytics();
            }
        });
    });

    // Helper: TTS Player with State
    let currentUtterance = null;
    let currentBtn = null;

    const resetButton = (btn) => {
        if (!btn) return;
        btn.innerHTML = '▶ Play';
        btn.style.color = ''; // Reset to default
        btn.style.borderColor = '';
    };

    const setPlayingButton = (btn) => {
        if (!btn) return;
        btn.innerHTML = '⏹ Stop';
        btn.style.color = '#ff4444'; // Red
        btn.style.borderColor = '#ff4444';
    };

    const playScript = (text, btn = null) => {
        if (!('speechSynthesis' in window)) {
            alert('Browser does not support TTS');
            return;
        }

        // If clicking the same button that is currently playing -> Stop
        if (currentBtn && currentBtn === btn && window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            resetButton(currentBtn);
            currentBtn = null;
            return;
        }

        // Stop any previous
        window.speechSynthesis.cancel();
        if (currentBtn) {
            resetButton(currentBtn);
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'de-DE';
        utterance.rate = 1.0;

        utterance.onend = () => {
            resetButton(btn);
            currentBtn = null;
        };

        utterance.onerror = () => {
            resetButton(btn);
            currentBtn = null;
        };

        window.speechSynthesis.speak(utterance);

        if (btn) {
            currentBtn = btn;
            setPlayingButton(btn);
        }
    };

    // Stage 3: Load Episodes
    const loadEpisodes = async () => {
        const list = document.getElementById('episode-list');
        list.innerHTML = '<p>Loading...</p>';
        try {
            const res = await fetch('/api/episodes');
            const episodes = await res.json();

            if (episodes.length === 0) {
                list.innerHTML = '<p>No episodes yet.</p>';
                return;
            }

            list.innerHTML = episodes.map(ep => `
                <div class="box" style="margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h3>${ep.title}</h3>
                        <p style="color: var(--text-muted); font-size: 0.9em;">Duration: ${ep.duration}</p>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button class="nav-btn play-ep-btn" data-script="${ep.script || ''}" data-audio="${ep.audioUrl || ''}">▶ Play</button>
                        <button class="nav-btn delete-ep-btn" data-id="${ep.id}" style="color: #ff4444;">🗑 Delete</button>
                    </div>
                </div>
            `).join('');

            // Attach events
            document.querySelectorAll('.play-ep-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const script = e.target.dataset.script;
                    const audio = e.target.dataset.audio;
                    if (script) {
                        playScript(script, e.target);
                    } else if (audio) {
                        // Fallback for old items
                        const a = new Audio(audio);
                        a.play();
                    }
                });
            });

            document.querySelectorAll('.delete-ep-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    if (!confirm('Delete this episode?')) return;
                    const id = e.currentTarget.dataset.id;
                    try {
                        const res = await fetch(`/api/episodes/${id}`, { method: 'DELETE' });
                        if (res.ok) {
                            loadEpisodes(); // Reload
                        } else {
                            alert('Failed to delete');
                        }
                    } catch (err) {
                        console.error(err);
                        alert('Error deleting');
                    }
                });
            });

        } catch (error) {
            console.error(error);
            list.innerHTML = '<p>Error loading episodes.</p>';
        }
    };

    // Stage 4: Analytics
    const loadAnalytics = async () => {
        const container = document.querySelector('.chart-container');
        container.innerHTML = 'Loading...';

        try {
            const res = await fetch('/api/analytics');
            const data = await res.json();

            // Simple CSS Bar Chart
            const bars = data.dailyListeners.map((val, idx) => {
                const height = Math.min(val, 200); // Scale roughly
                return `<div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">
                            <div style="width: 30px; height: ${height}px; background: var(--primary); border-radius: 4px;"></div>
                            <span style="font-size: 12px; color: #888;">Day ${idx + 1}</span>
                        </div>`;
            }).join('');

            container.innerHTML = `
                <div style="display: flex; gap: 20px; margin-bottom: 30px;">
                    <div class="box" style="flex: 1; text-align: center;">
                        <h2>${data.totalPlays}</h2>
                        <p>Total Plays</p>
                    </div>
                </div>
                <h3>Weekly Listeners</h3>
                <div style="display: flex; align-items: flex-end; gap: 15px; height: 250px; padding: 20px; background: var(--surface); border-radius: 8px;">
                    ${bars}
                </div>
            `;
        } catch (e) {
            container.innerHTML = 'Error loading analytics';
        }
    };

    // Stage 1: Generate Podcast
    const generateBtn = document.getElementById('generate-btn');
    const textInput = document.getElementById('text-input');
    const urlInput = document.getElementById('url-input');
    const loader = document.getElementById('loader');
    const playerContainer = document.getElementById('player-container');
    const audioPreview = document.getElementById('audio-preview');

    if (generateBtn) {
        generateBtn.addEventListener('click', async () => {
            const text = textInput.value.trim();
            const url = urlInput.value.trim();

            if (!text && !url) {
                alert('Please enter text or a URL');
                return;
            }

            // Show Loader
            loader.classList.remove('hidden');
            playerContainer.classList.add('hidden');
            generateBtn.disabled = true;

            try {
                const response = await fetch('/api/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text, url })
                });

                const data = await response.json();
                if (!data.success) throw new Error(data.error);

                loader.classList.add('hidden');
                playerContainer.classList.remove('hidden');

                // Hide default audio player, show custom play button for TTS
                audioPreview.style.display = 'none';

                // Create or update a custom play button in the player container
                let customPlayBtn = document.getElementById('custom-play-btn');
                if (!customPlayBtn) {
                    customPlayBtn = document.createElement('button');
                    customPlayBtn.id = 'custom-play-btn';
                    customPlayBtn.className = 'primary-btn';
                    customPlayBtn.innerText = '▶ Play Generated Podcast';
                    customPlayBtn.style.marginTop = '10px';
                    playerContainer.appendChild(customPlayBtn);
                }

                // Remove old event listeners by cloning
                const newBtn = customPlayBtn.cloneNode(true);
                customPlayBtn.parentNode.replaceChild(newBtn, customPlayBtn);

                newBtn.addEventListener('click', () => {
                    const episode = data.episodes[0];
                    // If generated from URL, we might want to fake the text or use the returned script
                    playScript(episode.script || text || "Podcast generated from URL.", newBtn);
                });

                // Auto play immediately?
                // playScript(data.episodes[0].script || text);

            } catch (error) {
                console.error(error);
                alert('Error generating podcast');
                loader.classList.add('hidden');
            } finally {
                generateBtn.disabled = false;
            }
        });
    }

    // Stage 2: Live Record (Mock)
    const recordBtn = document.getElementById('record-btn');
    const stopBtn = document.getElementById('stop-btn');
    const correctionDisplay = document.getElementById('correction-display');

    if (recordBtn) {
        recordBtn.addEventListener('click', () => {
            recordBtn.classList.add('hidden');
            stopBtn.classList.remove('hidden');

            // Simulating recording state
        });

        stopBtn.addEventListener('click', async () => {
            stopBtn.classList.add('hidden');
            recordBtn.classList.remove('hidden');

            // In real app: Stop MediaRecorder, get Blob, send FormData
            // Here: Mock call
            try {
                const response = await fetch('/api/record', {
                    method: 'POST'
                });
                const data = await response.json();

                correctionDisplay.classList.remove('hidden');
                document.getElementById('original-text').textContent = data.original;
                document.getElementById('corrected-text').textContent = data.corrected;
            } catch (error) {
                console.error(error);
                alert('Error processing audio');
            }
        });
    }
});
