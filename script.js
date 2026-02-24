class ProtectionApp {
    constructor() {
        this.initElements();
        this.bindEvents();
    }

    initElements() {
        this.uploadCard = document.getElementById('uploadCard');
        this.statusCard = document.getElementById('statusCard');
        this.dropZone = document.getElementById('dropZone');
        this.fileInput = document.getElementById('fileInput');
        this.browseBtn = document.getElementById('browseBtn');
        this.progressContainer = document.getElementById('progressContainer');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.statusTitle = document.getElementById('statusTitle');
        this.statusText = document.getElementById('statusText');
        this.downloadLink = document.getElementById('downloadLink');
    }

    bindEvents() {
        this.dropZone.addEventListener('click', () => this.fileInput.click());
        this.browseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.fileInput.click();
        });

        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        this.dropZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.dropZone.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.dropZone.addEventListener('drop', (e) => this.handleDrop(e));
    }

    handleDragOver(e) {
        e.preventDefault();
        this.dropZone.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.dropZone.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.dropZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    async processFile(file) {
        if (!file.name.endsWith('.so')) {
            this.showError('Please select a valid lib.so file');
            return;
        }

        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            this.showError('File size too large. Max 10MB');
            return;
        }

        this.showProgress(10, 'Analyzing lib.so...');
        
        const formData = new FormData();
        formData.append('libso', file);

        try {
            const response = await fetch('upload.php', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error('Upload failed');

            this.showProgress(50, 'Injecting protection...');
            
            const protectResponse = await fetch('protect.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            if (!protectResponse.ok) throw new Error('Protection failed');

            const result = await protectResponse.json();
            
            this.showProgress(100, 'Protection complete!');
            setTimeout(() => {
                this.showSuccess(result.filename);
            }, 500);

        } catch (error) {
            console.error(error);
            this.showError('Protection failed. Please try again.');
        }
    }

    showProgress(percent, text) {
        this.uploadCard.style.display = 'none';
        this.progressContainer.style.display = 'block';
        this.progressFill.style.width = percent + '%';
        this.progressText.textContent = text;
    }

    showSuccess(filename) {
        this.progressContainer.style.display = 'none';
        this.statusCard.style.display = 'block';
        this.statusTitle.textContent = 'Protection Complete!';
        this.statusText.textContent = `Protected ${filename} - Size increase: <1MB`;
        this.downloadLink.href = `protected/${filename}`;
        this.downloadLink.download = filename;
    }

    showError(message) {
        this.statusTitle.textContent = 'Error';
        this.statusText.textContent = message;
        this.statusCard.className = 'status-card';
        const icon = this.statusCard.querySelector('.status-icon');
        icon.className = 'status-icon error';
        icon.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
        this.statusCard.style.display = 'block';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ProtectionApp();
});