// Gemini Image Analysis - Frontend JavaScript

// State
let selectedFiles = [];
let currentMode = 'comprehensive';
let analysisResults = [];

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const previewSection = document.getElementById('previewSection');
const previewGrid = document.getElementById('previewGrid');
const imageCount = document.getElementById('imageCount');
const clearBtn = document.getElementById('clearBtn');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsSection = document.getElementById('resultsSection');
const resultsGrid = document.getElementById('resultsGrid');
const downloadBtn = document.getElementById('downloadBtn');
const modeButtons = document.querySelectorAll('.mode-btn');
const aboutBtn = document.getElementById('aboutBtn');
const aboutModal = document.getElementById('aboutModal');
const closeModal = document.getElementById('closeModal');

// Initialize
init();

function init() {
    setupEventListeners();
    checkAPIHealth();
}

function setupEventListeners() {
    // About modal
    aboutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        aboutModal.classList.add('show');
    });

    closeModal.addEventListener('click', () => {
        aboutModal.classList.remove('show');
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === aboutModal) {
            aboutModal.classList.remove('show');
        }
    });

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && aboutModal.classList.contains('show')) {
            aboutModal.classList.remove('show');
        }
    });
    // Mode selection
    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.dataset.mode;
        });
    });

    // Upload button
    uploadBtn.addEventListener('click', () => fileInput.click());

    // File input change
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', (e) => {
        if (e.target === uploadArea || e.target.closest('.upload-content')) {
            fileInput.click();
        }
    });

    // Clear button
    clearBtn.addEventListener('click', clearFiles);

    // Analyze button
    analyzeBtn.addEventListener('click', analyzeImages);

    // Download button
    downloadBtn.addEventListener('click', downloadResults);
}

async function checkAPIHealth() {
    try {
        const response = await fetch('/api/health');
        const data = await response.json();
        console.log('API Health:', data);
    } catch (error) {
        console.error('API Health Check Failed:', error);
    }
}

function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');

    const files = Array.from(e.dataTransfer.files).filter(file =>
        file.type.startsWith('image/')
    );

    addFiles(files);
}

function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    addFiles(files);
}

function addFiles(files) {
    // Limit to 10 images
    const remainingSlots = 10 - selectedFiles.length;
    const filesToAdd = files.slice(0, remainingSlots);

    selectedFiles.push(...filesToAdd);
    updatePreview();

    if (files.length > remainingSlots) {
        showNotification('Maximum 10 images allowed', 'warning');
    }
}

function updatePreview() {
    if (selectedFiles.length === 0) {
        previewSection.style.display = 'none';
        return;
    }

    previewSection.style.display = 'block';
    imageCount.textContent = selectedFiles.length;

    previewGrid.innerHTML = '';

    selectedFiles.forEach((file, index) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            previewItem.innerHTML = `
                <img src="${e.target.result}" alt="${file.name}">
                <button class="preview-remove" data-index="${index}">×</button>
            `;

            previewItem.querySelector('.preview-remove').addEventListener('click', () => {
                removeFile(index);
            });

            previewGrid.appendChild(previewItem);
        };

        reader.readAsDataURL(file);
    });
}

function removeFile(index) {
    selectedFiles.splice(index, 1);
    updatePreview();
}

function clearFiles() {
    selectedFiles = [];
    fileInput.value = '';
    updatePreview();
}

async function analyzeImages() {
    if (selectedFiles.length === 0) {
        showNotification('Please select at least one image', 'error');
        return;
    }

    // Show loading state
    const btnText = analyzeBtn.querySelector('.btn-text');
    const btnLoader = analyzeBtn.querySelector('.btn-loader');
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline-flex';
    analyzeBtn.disabled = true;

    analysisResults = [];
    resultsGrid.innerHTML = '';
    resultsSection.style.display = 'none';

    try {
        if (selectedFiles.length === 1) {
            // Single image analysis
            const result = await analyzeSingleImage(selectedFiles[0]);
            analysisResults.push(result);
        } else {
            // Batch analysis
            const results = await analyzeBatchImages(selectedFiles);
            analysisResults = results;
        }

        displayResults();
        showNotification('Analysis completed successfully!', 'success');

    } catch (error) {
        console.error('Analysis error:', error);
        showNotification('Analysis failed: ' + error.message, 'error');
    } finally {
        // Reset button state
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
        analyzeBtn.disabled = false;
    }
}

async function analyzeSingleImage(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('mode', currentMode);

    const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Add file and preview URL to result
    data.file = file;
    data.previewUrl = URL.createObjectURL(file);

    return data;
}

async function analyzeBatchImages(files) {
    const formData = new FormData();
    files.forEach(file => {
        formData.append('files', file);
    });
    formData.append('mode', currentMode);

    const response = await fetch('/api/batch-analyze', {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Add file and preview URLs to results
    return data.results.map((result, index) => {
        result.file = files[index];
        result.previewUrl = URL.createObjectURL(files[index]);
        return result;
    });
}

function displayResults() {
    resultsSection.style.display = 'block';
    resultsGrid.innerHTML = '';

    analysisResults.forEach((result, index) => {
        const card = createResultCard(result, index);
        resultsGrid.appendChild(card);
    });

    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function createResultCard(result, index) {
    const card = document.createElement('div');
    card.className = 'result-card';

    const statusIcon = result.success ? '✅' : '❌';
    const statusText = result.success ? 'Success' : 'Failed';

    card.innerHTML = `
        <div class="result-header">
            <img src="${result.previewUrl}" alt="${result.image_name}" class="result-image">
            <div class="result-info">
                <h4>${statusIcon} ${result.image_name || `Image ${index + 1}`}</h4>
                <p class="result-meta">
                    Status: ${statusText} • 
                    Mode: ${currentMode} • 
                    Time: ${new Date(result.timestamp).toLocaleTimeString()}
                </p>
            </div>
        </div>
        <div class="result-content">
${result.success ? result.analysis : `Error: ${result.error}`}
        </div>
    `;

    return card;
}

function downloadResults() {
    if (analysisResults.length === 0) {
        showNotification('No results to download', 'warning');
        return;
    }

    const results = analysisResults.map((result, index) => ({
        image_name: result.image_name || `image_${index + 1}`,
        mode: currentMode,
        timestamp: result.timestamp,
        success: result.success,
        analysis: result.analysis,
        error: result.error
    }));

    const dataStr = JSON.stringify(results, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analysis_results_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification('Results downloaded!', 'success');
}

function showNotification(message, type = 'info') {
    // Simple console notification for now
    // You can implement a toast notification system here
    console.log(`[${type.toUpperCase()}] ${message}`);

    // Optional: Alert for important messages
    if (type === 'error') {
        alert(message);
    }
}
